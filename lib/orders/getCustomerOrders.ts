import { createServiceClient } from "@/lib/supabase/server";
import { mapOrderItem, type OrderConfirmationData } from "@/lib/orders/getOrderConfirmation";
import { customerOrdersSinceIso, isResumableOrderStatus } from "@/lib/orders/window";

export type CustomerOrderSummary = {
  id: string;
  total: number;
  status: string;
  createdAt: string;
  canResume: boolean;
  items: OrderConfirmationData["items"];
};

export async function getCustomerOrders(customerId: string): Promise<CustomerOrderSummary[]> {
  const supabase = createServiceClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, total, status, created_at")
    .eq("customer_id", customerId)
    .gte("created_at", customerOrdersSinceIso())
    .order("created_at", { ascending: false });

  if (!orders || orders.length === 0) return [];

  // Un solo query para los items de todas las órdenes, en vez de N+1.
  const { data: items } = await supabase
    .from("order_items")
    .select("order_id, quantity, unit_price, products(name)")
    .in(
      "order_id",
      orders.map((o) => o.id)
    );

  const itemsByOrder = new Map<string, OrderConfirmationData["items"]>();
  for (const item of items ?? []) {
    const list = itemsByOrder.get(item.order_id) ?? [];
    list.push(mapOrderItem(item));
    itemsByOrder.set(item.order_id, list);
  }

  return orders.map((o) => ({
    id: o.id,
    total: o.total,
    status: o.status,
    createdAt: o.created_at,
    canResume: isResumableOrderStatus(o.status),
    items: itemsByOrder.get(o.id) ?? [],
  }));
}
