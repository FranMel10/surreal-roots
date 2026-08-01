import { createServiceClient } from "@/lib/supabase/server";

export type OrderConfirmationData = {
  order: {
    id: string;
    total: number;
    fulfillment_type: string;
    delivery_address: string | null;
    status: string;
    created_at: string;
  };
  items: { quantity: number; unitPrice: number; productName: string }[];
  locationName: string | null;
};

export async function getOrderConfirmationByField(
  field: "id" | "identificador_enlace_comercio",
  value: string
): Promise<OrderConfirmationData | null> {
  const supabase = createServiceClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, total, fulfillment_type, delivery_address, status, created_at, location_id")
    .eq(field, value)
    .single();

  if (!order) return null;

  const { data: items } = await supabase
    .from("order_items")
    .select("quantity, unit_price, products(name)")
    .eq("order_id", order.id);

  let locationName: string | null = null;
  if (order.location_id) {
    const { data: location } = await supabase
      .from("locations")
      .select("name")
      .eq("id", order.location_id)
      .single();
    locationName = location?.name ?? null;
  }

  return {
    order,
    items: (items ?? []).map((item) => ({
      quantity: item.quantity,
      unitPrice: item.unit_price,
      productName: (item.products as unknown as { name: string })?.name ?? "Producto",
    })),
    locationName,
  };
}
