import type { createServiceClient } from "@/lib/supabase/server";
import { releaseDiscountVoucher } from "@/lib/orders/vouchers";

type ServiceClient = ReturnType<typeof createServiceClient>;

type HoldRow = {
  id: string;
  cashback_applied: number | string | null;
  first_pound_discount: number | string | null;
  status: string;
};

export async function releaseUnpaidHolds(
  supabase: ServiceClient,
  customerId: string,
  order: HoldRow,
  note = "Pedido cancelado — cashback devuelto"
) {
  if (order.status !== "pending_payment") return;

  const cashbackApplied = Number(order.cashback_applied ?? 0);
  if (cashbackApplied > 0) {
    const { data: newBalance, error } = await supabase.rpc("restore_cashback_balance", {
      p_customer_id: customerId,
      p_amount: cashbackApplied,
    });

    if (error || newBalance == null) {
      console.error(`No se pudo devolver cashback del pedido ${order.id}:`, error);
    } else {
      await supabase.from("cashback_transactions").insert({
        customer_id: customerId,
        order_id: order.id,
        type: "adjustment",
        amount: cashbackApplied,
        balance_after: newBalance,
        note,
      });
    }
  }

  if (Number(order.first_pound_discount ?? 0) > 0) {
    await supabase.from("customers").update({ first_pound_discount_used: false }).eq("id", customerId);
  }

  await releaseDiscountVoucher(supabase, order.id);
}

export async function cancelUnpaidOrder(
  supabase: ServiceClient,
  customerId: string,
  orderId: string
): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  const { data: order } = await supabase
    .from("orders")
    .select("id, customer_id, status, cashback_applied, first_pound_discount")
    .eq("id", orderId)
    .eq("customer_id", customerId)
    .maybeSingle();

  if (!order) return { ok: false, error: "No encontramos ese pedido", status: 404 };

  if (order.status !== "pending_payment" && order.status !== "abandoned") {
    return { ok: false, error: "Este pedido ya no se puede cancelar", status: 400 };
  }

  await releaseUnpaidHolds(supabase, customerId, order);

  const { error } = await supabase
    .from("orders")
    .update({ status: "cancelled", updated_at: new Date().toISOString() })
    .eq("id", order.id)
    .in("status", ["pending_payment", "abandoned"]);

  if (error) return { ok: false, error: "No se pudo cancelar el pedido", status: 500 };
  return { ok: true };
}
