import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import {
  getOrderContextFromCookies,
  getReferralCodeFromCookies,
  SESSION_COOKIE_NAMES,
} from "@/lib/session";
import { getCurrentCustomerId } from "@/lib/customer";
import { attachWompiPaymentLink } from "@/lib/orders/attachWompiPaymentLink";
import { attributeAllyReferral } from "@/lib/allied/referrals";
import { priceCart } from "@/lib/orders/priceCart";
import { claimDiscountVoucher, releaseDiscountVoucher } from "@/lib/orders/vouchers";
import { cancelUnpaidOrder } from "@/lib/orders/cancelUnpaidOrder";
import { resumeOrderPayment } from "@/lib/orders/resumePayment";
import { getActivePickupLocation } from "@/lib/orders/pickupLocations";
import { normalizeContactPhone } from "@/lib/orders/contactPhone";
import { isRateLimited } from "@/lib/security/rateLimit";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive().max(24),
      })
    )
    .min(1)
    .max(30),
  applyCashback: z.boolean().optional(),
  voucherCode: z.string().trim().max(24).nullable().optional(),
  contactPhone: z.string().nullable().optional(),
  acceptTerms: z.boolean().optional(),
  marketingOptIn: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  const orderContext = getOrderContextFromCookies();

  if (!customerId || !orderContext) {
    return NextResponse.json({ error: "Sesión inválida, volvé a entrar con tu correo" }, { status: 401 });
  }

  let pickupLocationId: string | null = null;
  if (orderContext.type === "pickup") {
    const pickup = await getActivePickupLocation(orderContext.locationId);
    if (!pickup) {
      return NextResponse.json({ error: "Elegí de nuevo la sucursal de recogida" }, { status: 400 });
    }
    pickupLocationId = pickup.id;
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Carrito inválido" }, { status: 400 });
  }

  const contactPhone = normalizeContactPhone(parsed.data.contactPhone ?? "");
  if (!contactPhone) {
    return NextResponse.json(
      { error: "Necesitamos un número de El Salvador, 8 dígitos, para contactarte." },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();
  if (await isRateLimited(supabase, `orders:${customerId}`, 12, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Demasiados pedidos seguidos. Esperá un momento." }, { status: 429 });
  }
  const applyCashback = parsed.data.applyCashback ?? false;
  const marketingOptIn = parsed.data.marketingOptIn === true;

  const { data: existingPending } = await supabase
    .from("orders")
    .select("id")
    .eq("customer_id", customerId)
    .eq("status", "pending_payment")
    .maybeSingle();

  if (existingPending) {
    if (contactPhone) {
      await supabase.from("orders").update({ contact_phone: contactPhone }).eq("id", existingPending.id);
    }
    const resumed = await resumeOrderPayment(supabase, {
      customerId,
      orderId: existingPending.id,
      origin: req.nextUrl.origin,
    });
    if (!resumed.ok) {
      return NextResponse.json({ error: resumed.error }, { status: resumed.status });
    }
    return NextResponse.json({
      orderId: existingPending.id,
      urlEnlace: resumed.urlEnlace,
      alreadyPaid: false,
    });
  }

  if (parsed.data.acceptTerms !== true) {
    return NextResponse.json(
      { error: "Tenés que aceptar los términos y la política de privacidad." },
      { status: 400 }
    );
  }

  const priced = await priceCart(supabase, {
    customerId,
    items: parsed.data.items,
    applyCashback,
    voucherCode: parsed.data.voucherCode,
  });

  if (!priced.ok) {
    return NextResponse.json({ error: priced.error }, { status: priced.status });
  }

  const {
    orderItems,
    subtotal,
    firstPoundDiscount,
    voucherDiscount,
    voucherId,
    voucherCode,
    cashbackApplied,
    total,
  } = priced.priced;
  const discountApplied = Math.round((firstPoundDiscount + voucherDiscount + cashbackApplied) * 100) / 100;

  if (firstPoundDiscount > 0) {
    const { data: reserved } = await supabase
      .from("customers")
      .update({ first_pound_discount_used: true })
      .eq("id", customerId)
      .eq("first_pound_discount_used", false)
      .select("id")
      .maybeSingle();

    if (!reserved) {
      const { data: pending } = await supabase
        .from("orders")
        .select("id")
        .eq("customer_id", customerId)
        .eq("status", "pending_payment")
        .maybeSingle();
      if (pending) {
        const resumed = await resumeOrderPayment(supabase, {
          customerId,
          orderId: pending.id,
          origin: req.nextUrl.origin,
        });
        if (!resumed.ok) {
          return NextResponse.json({ error: resumed.error }, { status: resumed.status });
        }
        return NextResponse.json({
          orderId: pending.id,
          urlEnlace: resumed.urlEnlace,
          alreadyPaid: false,
        });
      }
      return NextResponse.json(
        { error: "El 15% de la primera libra ya se usó en otro pedido" },
        { status: 409 }
      );
    }
  }

  let cashbackBalanceAfter: number | null = null;
  if (cashbackApplied > 0) {
    const { data: newBalance, error: cashbackError } = await supabase.rpc("decrement_cashback_balance", {
      p_customer_id: customerId,
      p_amount: cashbackApplied,
    });

    if (cashbackError || newBalance == null) {
      if (firstPoundDiscount > 0) {
        await supabase
          .from("customers")
          .update({ first_pound_discount_used: false })
          .eq("id", customerId);
      }
      return NextResponse.json({ error: "No se pudo aplicar el cashback" }, { status: 409 });
    }
    cashbackBalanceAfter = Number(newBalance);
  }

  const acceptedAt = new Date().toISOString();
  await supabase
    .from("customers")
    .update({
      terms_accepted_at: acceptedAt,
      ...(marketingOptIn ? { marketing_opt_in: true, marketing_opt_in_at: acceptedAt } : {}),
    })
    .eq("id", customerId);

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      customer_id: customerId,
      location_id: pickupLocationId,
      fulfillment_type: orderContext.type,
      delivery_address: orderContext.type === "delivery" ? orderContext.address : null,
      contact_phone: contactPhone,
      terms_accepted_at: acceptedAt,
      marketing_opt_in: marketingOptIn,
      subtotal,
      discount_applied: discountApplied,
      cashback_applied: cashbackApplied,
      first_pound_discount: firstPoundDiscount,
      voucher_id: voucherId,
      voucher_code: voucherCode,
      voucher_discount: voucherDiscount,
      total,
      status: total <= 0 ? "paid" : "pending_payment",
    })
    .select("id")
    .single();

  if (error || !order) {
    const uniquePending =
      error?.code === "23505" ||
      String(error?.message ?? "").includes("orders_one_pending_payment_per_customer");

    if (cashbackApplied > 0) {
      await supabase.rpc("restore_cashback_balance", {
        p_customer_id: customerId,
        p_amount: cashbackApplied,
      });
    }

    if (uniquePending) {
      const { data: pending } = await supabase
        .from("orders")
        .select("id")
        .eq("customer_id", customerId)
        .eq("status", "pending_payment")
        .maybeSingle();
      if (pending) {
        const resumed = await resumeOrderPayment(supabase, {
          customerId,
          orderId: pending.id,
          origin: req.nextUrl.origin,
        });
        if (resumed.ok) {
          return NextResponse.json({
            orderId: pending.id,
            urlEnlace: resumed.urlEnlace,
            alreadyPaid: false,
          });
        }
        return NextResponse.json({ error: resumed.error }, { status: resumed.status });
      }
    } else if (firstPoundDiscount > 0) {
      await supabase.from("customers").update({ first_pound_discount_used: false }).eq("id", customerId);
    }
    return NextResponse.json({ error: "No se pudo crear el pedido" }, { status: 500 });
  }

  if (voucherDiscount > 0 && voucherId) {
    const claimed = await claimDiscountVoucher(supabase, {
      voucherId,
      orderId: order.id,
      customerId,
      amount: voucherDiscount,
    });
    if (!claimed) {
      if (cashbackApplied > 0) {
        await supabase.rpc("restore_cashback_balance", {
          p_customer_id: customerId,
          p_amount: cashbackApplied,
        });
      }
      if (firstPoundDiscount > 0) {
        await supabase.from("customers").update({ first_pound_discount_used: false }).eq("id", customerId);
      }
      await supabase.from("orders").update({ status: "cancelled" }).eq("id", order.id);
      return NextResponse.json({ error: "Ese código ya no está disponible" }, { status: 409 });
    }
  }

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems.map((item) => ({ ...item, order_id: order.id })));

  if (itemsError) {
    if (cashbackApplied > 0) {
      await supabase.rpc("restore_cashback_balance", {
        p_customer_id: customerId,
        p_amount: cashbackApplied,
      });
    }
    if (firstPoundDiscount > 0) {
      await supabase.from("customers").update({ first_pound_discount_used: false }).eq("id", customerId);
    }
    await releaseDiscountVoucher(supabase, order.id);
    await supabase.from("orders").update({ status: "cancelled" }).eq("id", order.id);
    return NextResponse.json({ error: "No se pudo guardar el detalle del pedido" }, { status: 500 });
  }

  if (cashbackApplied > 0 && cashbackBalanceAfter != null) {
    await supabase.from("cashback_transactions").insert({
      customer_id: customerId,
      order_id: order.id,
      type: "redeem",
      amount: cashbackApplied,
      balance_after: cashbackBalanceAfter,
      note: "Aplicado en checkout",
    });
  }

  const referralCode = getReferralCodeFromCookies();
  let clearReferralCookie = false;

  if (referralCode) {
    clearReferralCookie = await attributeAllyReferral(supabase, {
      referralCode,
      customerId,
      orderId: order.id,
    });
  }

  const identificadorEnlaceComercio = `order-${order.id}`;
  const origin = req.nextUrl.origin;
  let urlEnlace: string | null = null;
  let alreadyPaid = total <= 0;

  if (!alreadyPaid) {
    try {
      urlEnlace = await attachWompiPaymentLink(supabase, {
        orderId: order.id,
        total,
        origin,
        identificador: identificadorEnlaceComercio,
      });
    } catch (err) {
      console.error(`No se pudo crear el enlace de pago para la orden ${order.id}:`, err);
      await cancelUnpaidOrder(supabase, customerId, order.id);
      return NextResponse.json(
        { error: "No se pudo abrir el pago. Tu cashback sigue disponible." },
        { status: 502 }
      );
    }
  }

  const res = NextResponse.json({ orderId: order.id, urlEnlace, alreadyPaid });

  if (clearReferralCookie) {
    res.cookies.set(SESSION_COOKIE_NAMES.referral, "", { path: "/", maxAge: 0 });
  }

  return res;
}
