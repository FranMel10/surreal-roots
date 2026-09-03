import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

// Un pedido pending se abandona al reintentar checkout. Si ya se descontó
// cashback o se reservó el 15% de la libra, hay que devolverlo.
export async function abandonPendingOrders(supabase: ServiceClient, customerId: string) {
  const { data: pending } = await supabase
    .from("orders")
    .select("id, cashback_applied, first_pound_discount")
    .eq("customer_id", customerId)
    .eq("status", "pending_payment");

  for (const order of pending ?? []) {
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
          note: "Pedido no pagado — cashback devuelto",
        });
      }
    }

    if (Number(order.first_pound_discount ?? 0) > 0) {
      await supabase
        .from("customers")
        .update({ first_pound_discount_used: false })
        .eq("id", customerId);
    }
  }

  await supabase
    .from("orders")
    .update({ status: "abandoned", updated_at: new Date().toISOString() })
    .eq("customer_id", customerId)
    .eq("status", "pending_payment");
}
