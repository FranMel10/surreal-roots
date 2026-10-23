import { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export type OrderConfirmationData = {
  order: {
    id: string;
    total: number;
    voucher_discount: number;
    voucher_code: string | null;
    fulfillment_type: string;
    delivery_address: string | null;
    status: string;
    created_at: string;
  };
  items: { quantity: number; unitPrice: number; productName: string }[];
  locationName: string | null;
};

type OrderRow = OrderConfirmationData["order"] & { location_id: string | null };

export function mapOrderItem(item: {
  quantity: number;
  unit_price: number;
  products: unknown;
}): OrderConfirmationData["items"][number] {
  return {
    quantity: item.quantity,
    unitPrice: item.unit_price,
    productName: (item.products as { name: string } | null)?.name ?? "Producto",
  };
}

// Comparte el fetch de items + nombre de sucursal entre las distintas formas
// de "encontrar una orden" (por id, por identificador de Wompi, la última
// pagada de un cliente, etc.) para no repetir esta lógica en cada una.
async function hydrateOrder(supabase: ServiceClient, order: OrderRow): Promise<OrderConfirmationData> {
  const { data: items } = await supabase
    .from("order_items")
    .select("quantity, unit_price, products(name)")
    .eq("order_id", order.id);

  let locationName: string | null = null;
  if (order.location_id) {
    const { data: location } = await supabase.from("locations").select("name").eq("id", order.location_id).single();
    locationName = location?.name ?? null;
  }

  return {
    order,
    items: (items ?? []).map(mapOrderItem),
    locationName,
  };
}

export async function getOrderConfirmationByField(
  field: "id" | "identificador_enlace_comercio",
  value: string
): Promise<OrderConfirmationData | null> {
  const supabase = createServiceClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, total, voucher_discount, voucher_code, fulfillment_type, delivery_address, status, created_at, location_id")
    .eq(field, value)
    .single();

  if (!order) return null;
  return hydrateOrder(supabase, order);
}

export async function getLatestPaidOrder(customerId: string): Promise<OrderConfirmationData | null> {
  const supabase = createServiceClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, total, voucher_discount, voucher_code, fulfillment_type, delivery_address, status, created_at, location_id")
    .eq("customer_id", customerId)
    .eq("status", "paid")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!order) return null;
  return hydrateOrder(supabase, order);
}
