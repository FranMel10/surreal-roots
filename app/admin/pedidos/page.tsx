import { createServiceClient } from "@/lib/supabase/server";
import { mapOrderItem } from "@/lib/orders/getOrderConfirmation";
import { contactPhoneHref, formatContactPhone } from "@/lib/orders/contactPhone";

export const revalidate = 0;

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pendiente de pago",
  paid: "Pagado",
  preparing: "Preparando",
  ready: "Listo",
  completed: "Completado",
  cancelled: "Cancelado",
  abandoned: "Pago incompleto",
};

const STATUS_STYLES: Record<string, string> = {
  pending_payment: "bg-yellow-100 text-yellow-800",
  paid: "bg-green-100 text-green-800",
  preparing: "bg-blue-100 text-blue-800",
  ready: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
  abandoned: "bg-espresso-50 text-espresso-400",
};

export default async function AdminPedidosPage() {
  const supabase = createServiceClient();

  const { data: orders, error } = await supabase
    .from("orders")
    .select("id, total, fulfillment_type, delivery_address, contact_phone, status, created_at, customers(name, phone_number), locations(name)")
    .order("created_at", { ascending: false })
    .limit(50);

  const orderIds = (orders ?? []).map((order) => order.id);
  const { data: itemRows, error: itemsError } =
    orderIds.length === 0
      ? { data: [], error: null }
      : await supabase
          .from("order_items")
          .select("order_id, quantity, unit_price, products(name)")
          .in("order_id", orderIds);

  const itemsByOrder = new Map<string, ReturnType<typeof mapOrderItem>[]>();
  for (const item of itemRows ?? []) {
    const list = itemsByOrder.get(item.order_id) ?? [];
    list.push(mapOrderItem(item));
    itemsByOrder.set(item.order_id, list);
  }

  return (
    <div className="px-4 py-5 sm:px-6 sm:py-8 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="font-display text-2xl">Pedidos</h2>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Últimos 50</p>
      </div>

      {error || itemsError ? (
        <p className="text-sm text-red-700">No se pudo cargar el detalle de los pedidos.</p>
      ) : (orders ?? []).length === 0 ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Todavía no hay pedidos.</p>
      ) : (
        <div className="grid gap-3">
          {(orders ?? []).map((order) => {
            const items = itemsByOrder.get(order.id) ?? [];
            const customer = Array.isArray(order.customers) ? order.customers[0] : order.customers;
            const location = Array.isArray(order.locations) ? order.locations[0] : order.locations;

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                  <div className="min-w-0 flex-1 basis-40">
                    <p className="font-medium break-words">
                      {customer?.name || customer?.phone_number || "Cliente"}
                    </p>
                    <p className="text-sm text-espresso-400 dark:text-espresso-100">
                      {new Date(order.created_at).toLocaleString("es-SV", {
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      })}{" "}
                      · {order.fulfillment_type === "delivery" ? "Delivery" : "Pickup"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <p className="font-medium">${Number(order.total).toFixed(2)}</p>
                    <span
                      className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                        STATUS_STYLES[order.status ?? ""] ?? "bg-espresso-50 text-espresso-400"
                      }`}
                    >
                      {STATUS_LABELS[order.status ?? ""] ?? order.status}
                    </span>
                  </div>
                </div>

                <ul className="mt-3 border-t border-[var(--border)] pt-3 grid gap-1">
                  {items.length === 0 ? (
                    <li className="text-sm text-espresso-400 dark:text-espresso-100">
                      Este pedido no tiene productos guardados.
                    </li>
                  ) : (
                    items.map((item, index) => (
                      <li key={index} className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="min-w-0 break-words">
                          <span className="font-medium">{item.quantity}×</span> {item.productName}
                        </span>
                        <span className="text-espresso-400 dark:text-espresso-100 shrink-0">
                          ${(item.quantity * item.unitPrice).toFixed(2)}
                        </span>
                      </li>
                    ))
                  )}
                </ul>

                <div className="mt-2 grid gap-1 text-sm">
                  {order.fulfillment_type === "delivery" && order.delivery_address ? (
                    <p className="text-espresso-400 dark:text-espresso-100 break-words">
                      Entrega: {order.delivery_address}
                    </p>
                  ) : null}
                  {order.fulfillment_type === "pickup" && location?.name ? (
                    <p className="text-espresso-400 dark:text-espresso-100 break-words">
                      Retiro: {location.name}
                    </p>
                  ) : null}
                  {order.contact_phone ? (
                    <a href={contactPhoneHref(order.contact_phone)} className="font-medium text-clay">
                      {formatContactPhone(order.contact_phone)}
                    </a>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}