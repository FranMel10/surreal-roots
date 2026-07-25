import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";

export default async function ConfirmacionPage({ params }: { params: { orderId: string } }) {
  const supabase = createServiceClient();

  const { data: order } = await supabase
    .from("orders")
    .select("id, total, fulfillment_type, delivery_address, status, created_at, location_id")
    .eq("id", params.orderId)
    .single();

  if (!order) notFound();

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

  return (
    <div className="px-6 py-12 max-w-md mx-auto text-center">
      <p className="text-clay font-medium mb-2">✓ Pedido recibido</p>
      <h1 className="font-display text-2xl mb-1">Gracias por tu pedido</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-8">
        Número de orden: {order.id.slice(0, 8).toUpperCase()}
      </p>

      <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 text-left mb-6">
        <p className="text-sm mb-3">
          {order.fulfillment_type === "pickup"
            ? `Retirás en ${locationName ?? "sucursal"}`
            : `Entrega en: ${order.delivery_address}`}
        </p>
        <div className="grid gap-2 mb-3">
          {(items ?? []).map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span>
                {item.quantity}× {(item.products as unknown as { name: string })?.name}
              </span>
              <span>${(item.unit_price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        <div className="flex justify-between font-medium border-t border-[var(--border)] pt-3">
          <span>Total</span>
          <span>${order.total.toFixed(2)}</span>
        </div>
      </div>

      <p className="text-xs text-espresso-400 dark:text-espresso-100">
        Estado: {order.status === "pending_payment" ? "Pendiente de pago" : order.status}
      </p>
    </div>
  );
}
