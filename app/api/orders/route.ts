import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import {
  getOrderContextFromCookies,
  getReferralCodeFromCookies,
  SESSION_COOKIE_NAMES,
} from "@/lib/session";
import { getCurrentCustomerId } from "@/lib/customer";
import { crearEnlacePago } from "@/lib/wompi";
import { attributeAllyReferral } from "@/lib/allied/referrals";
import { priceCart } from "@/lib/orders/priceCart";
import { abandonPendingOrders } from "@/lib/orders/abandonPending";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  applyCashback: z.boolean().optional(),
});

export async function POST(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  const orderContext = getOrderContextFromCookies();

  if (!customerId || !orderContext) {
    return NextResponse.json({ error: "Sesión inválida, volvé a entrar con tu correo" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Carrito inválido" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const applyCashback = parsed.data.applyCashback ?? false;

  const priced = await priceCart(supabase, {
    customerId,
    items: parsed.data.items,
    applyCashback,
  });

  if (!priced.ok) {
    return NextResponse.json({ error: priced.error }, { status: priced.status });
  }

  const { orderItems, subtotal, firstPoundDiscount, cashbackApplied, total } = priced.priced;
  const discountApplied = Math.round((firstPoundDiscount + cashbackApplied) * 100) / 100;

  await abandonPendingOrders(supabase, customerId);

  if (firstPoundDiscount > 0) {
    const { data: reserved } = await supabase
      .from("customers")
      .update({ first_pound_discount_used: true })
      .eq("id", customerId)
      .eq("first_pound_discount_used", false)
      .select("id")
      .maybeSingle();

    if (!reserved) {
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

  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      customer_id: customerId,
      location_id: orderContext.type === "pickup" ? orderContext.locationId : null,
      fulfillment_type: orderContext.type,
      delivery_address: orderContext.type === "delivery" ? orderContext.address : null,
      subtotal,
      discount_applied: discountApplied,
      cashback_applied: cashbackApplied,
      first_pound_discount: firstPoundDiscount,
      total,
      status: total <= 0 ? "paid" : "pending_payment",
    })
    .select("id")
    .single();

  if (error || !order) {
    if (cashbackApplied > 0) {
      await supabase.rpc("restore_cashback_balance", {
        p_customer_id: customerId,
        p_amount: cashbackApplied,
      });
    }
    if (firstPoundDiscount > 0) {
      await supabase.from("customers").update({ first_pound_discount_used: false }).eq("id", customerId);
    }
    return NextResponse.json({ error: "No se pudo crear el pedido" }, { status: 500 });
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
      const enlace = await crearEnlacePago({
        identificadorEnlaceComercio,
        monto: total,
        nombreProducto: "Pedido Surreal Roots Coffee",
        urlRedirect: `${origin}/confirmacion/${order.id}`,
        urlWebhook: `${origin}/api/webhooks/wompi`,
      });

      urlEnlace = enlace.urlEnlace;

      await supabase
        .from("orders")
        .update({
          identificador_enlace_comercio: identificadorEnlaceComercio,
          id_enlace_wompi: String(enlace.idEnlace),
        })
        .eq("id", order.id);
    } catch (err) {
      console.error(`No se pudo crear el enlace de pago para la orden ${order.id}:`, err);
    }
  }

  const res = NextResponse.json({ orderId: order.id, urlEnlace, alreadyPaid });

  if (clearReferralCookie) {
    res.cookies.set(SESSION_COOKIE_NAMES.referral, "", { path: "/", maxAge: 0 });
  }

  return res;
}
