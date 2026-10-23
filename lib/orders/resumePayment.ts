import type { createServiceClient } from "@/lib/supabase/server";
import { abandonPendingOrders } from "@/lib/orders/abandonPending";
import { attachWompiPaymentLink } from "@/lib/orders/attachWompiPaymentLink";
import { isResumableOrderStatus, isWithinCustomerOrdersWindow } from "@/lib/orders/window";
import { claimDiscountVoucher, releaseDiscountVoucher } from "@/lib/orders/vouchers";

type ServiceClient = ReturnType<typeof createServiceClient>;

type ResumeOk = { ok: true; urlEnlace: string };
type ResumeErr = { ok: false; error: string; status: number };

export async function resumeOrderPayment(
  supabase: ServiceClient,
  params: { customerId: string; orderId: string; origin: string }
): Promise<ResumeOk | ResumeErr> {
  const { data: order } = await supabase
    .from("orders")
    .select(
      "id, customer_id, total, status, created_at, cashback_applied, first_pound_discount, voucher_id, voucher_discount"
    )
    .eq("id", params.orderId)
    .eq("customer_id", params.customerId)
    .maybeSingle();

  if (!order) return { ok: false, error: "No encontramos ese pedido", status: 404 };

  if (!isResumableOrderStatus(order.status)) {
    return { ok: false, error: "Este pedido ya no se puede pagar", status: 400 };
  }

  if (!isWithinCustomerOrdersWindow(order.created_at)) {
    return { ok: false, error: "Este pedido ya venció. Armá uno nuevo desde el menú.", status: 410 };
  }

  if (order.status === "abandoned") {
    const voucherDiscount = Number(order.voucher_discount ?? 0);
    if (voucherDiscount > 0 && order.voucher_id) {
      const claimed = await claimDiscountVoucher(supabase, {
        voucherId: order.voucher_id,
        orderId: order.id,
        customerId: params.customerId,
        amount: voucherDiscount,
      });
      if (!claimed) {
        return {
          ok: false,
          error: "Ese código de descuento ya no está disponible. Armá un pedido nuevo desde el menú.",
          status: 409,
        };
      }
    }

    const cashbackApplied = Number(order.cashback_applied ?? 0);
    if (cashbackApplied > 0) {
      const { data: newBalance, error } = await supabase.rpc("decrement_cashback_balance", {
        p_customer_id: params.customerId,
        p_amount: cashbackApplied,
      });
      if (error || newBalance == null) {
        await releaseDiscountVoucher(supabase, order.id);
        return {
          ok: false,
          error: "Ya no alcanza el cashback de este pedido. Armá uno nuevo desde el menú.",
          status: 409,
        };
      }
      await supabase.from("cashback_transactions").insert({
        customer_id: params.customerId,
        order_id: order.id,
        type: "redeem",
        amount: cashbackApplied,
        balance_after: Number(newBalance),
        note: "Reaplicado al retomar el pedido",
      });
    }

    if (Number(order.first_pound_discount ?? 0) > 0) {
      await supabase
        .from("customers")
        .update({ first_pound_discount_used: true })
        .eq("id", params.customerId)
        .eq("first_pound_discount_used", false);
    }

    const { error: reopenError } = await supabase
      .from("orders")
      .update({ status: "pending_payment", updated_at: new Date().toISOString() })
      .eq("id", order.id)
      .eq("status", "abandoned");

    if (reopenError) {
      await releaseDiscountVoucher(supabase, order.id);
      return { ok: false, error: "No se pudo retomar el pedido", status: 500 };
    }
  }

  await abandonPendingOrders(supabase, params.customerId, order.id);

  try {
    const urlEnlace = await attachWompiPaymentLink(supabase, {
      orderId: order.id,
      total: Number(order.total),
      origin: params.origin,
      identificador: `order-${order.id}-r${Date.now()}`,
    });
    return { ok: true, urlEnlace };
  } catch (err) {
    console.error(`No se pudo crear el enlace de pago para retomar ${order.id}:`, err);
    return { ok: false, error: "No se pudo abrir el pago. Intentá de nuevo en unos segundos.", status: 502 };
  }
}
