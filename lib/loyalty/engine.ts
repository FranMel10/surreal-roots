import { createServiceClient } from "@/lib/supabase/server";

type LoyaltyRule = {
  id: string;
  name: string;
  orders_required: number;
  reward_type: "free_item" | "discount_percent" | "discount_fixed";
  reward_value: number | null;
  free_product_id: string | null;
};

/**
 * Cuenta cuántos pedidos completados lleva un cliente y determina
 * si alguna regla activa (configurada en el Portal Surreal) aplica
 * para su próximo pedido.
 */
export async function getLoyaltyStatus(customerId: string) {
  const supabase = createServiceClient();

  const { count: completedOrders } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("customer_id", customerId)
    .eq("status", "completed");

  const { data: rules } = await supabase
    .from("loyalty_rules")
    .select("*")
    .eq("is_active", true);

  const orderCount = (completedOrders ?? 0) + 1; // el pedido que está a punto de hacer

  const eligibleRules = (rules ?? []).filter(
    (r: LoyaltyRule) => r.orders_required > 0 && orderCount % r.orders_required === 0
  );

  const upcoming = (rules ?? [])
    .map((r: LoyaltyRule) => ({
      rule: r,
      ordersUntil: r.orders_required - (orderCount % r.orders_required || r.orders_required),
    }))
    .sort((a, b) => a.ordersUntil - b.ordersUntil);

  return {
    ordersCompleted: completedOrders ?? 0,
    eligibleRules,      // reglas que aplican YA en este pedido
    nextReward: upcoming[0] ?? null, // próxima recompensa a mostrar en UI
  };
}
