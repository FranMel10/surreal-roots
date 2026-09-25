import type { createServiceClient } from "@/lib/supabase/server";
import { releaseUnpaidHolds } from "@/lib/orders/cancelUnpaidOrder";

type ServiceClient = ReturnType<typeof createServiceClient>;

// Un pedido pending se abandona al reintentar checkout. Si ya se descontó
// cashback o se reservó el 15% de la libra, hay que devolverlo.
export async function abandonPendingOrders(
  supabase: ServiceClient,
  customerId: string,
  exceptOrderId?: string
) {
  let pendingQuery = supabase
    .from("orders")
    .select("id, cashback_applied, first_pound_discount, status")
    .eq("customer_id", customerId)
    .eq("status", "pending_payment");

  if (exceptOrderId) pendingQuery = pendingQuery.neq("id", exceptOrderId);

  const { data: pending } = await pendingQuery;

  for (const order of pending ?? []) {
    await releaseUnpaidHolds(supabase, customerId, order, "Pedido no pagado — cashback devuelto");
  }

  let abandonQuery = supabase
    .from("orders")
    .update({ status: "abandoned", updated_at: new Date().toISOString() })
    .eq("customer_id", customerId)
    .eq("status", "pending_payment");

  if (exceptOrderId) abandonQuery = abandonQuery.neq("id", exceptOrderId);

  await abandonQuery;
}
