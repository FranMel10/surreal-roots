import { createServiceClient } from "@/lib/supabase/server";

export const revalidate = 0;

const STATUS_LABELS: Record<string, string> = {
  paid: "Pagado",
  pending: "Pendiente",
  cancelled: "Cancelado",
  fulfilled: "Entregado",
};

const STATUS_STYLES: Record<string, string> = {
  paid: "bg-green-100 text-green-800",
  pending: "bg-yellow-100 text-yellow-800",
  cancelled: "bg-red-100 text-red-800",
  fulfilled: "bg-blue-100 text-blue-800",
};

export default async function AdminPedidosPage() {
  const supabase = createServiceClient();

  const { data: orders } = await supabase
    .from("orders")
    .select("id, total, fulfillment_type, status, created_at, customers(name, phone_number)")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl">Pedidos</h2>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Últimos 50</p>
      </div>

      {(orders ?? []).length === 0 ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Todavía no hay pedidos.</p>
      ) : (
        <div className="grid gap-3">
          {(orders ?? []).map((order: any) => (
            <div
              key={order.id}
              className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 flex items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">
                  {order.customers?.name || order.customers?.phone_number || "Cliente"}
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

              <p className="font-medium shrink-0">${order.total.toFixed(2)}</p>

              <span
                className={`text-xs px-2 py-1 rounded-sm shrink-0 ${
                  STATUS_STYLES[order.status] ?? "bg-espresso-50 text-espresso-400"
                }`}
              >
                {STATUS_LABELS[order.status] ?? order.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}