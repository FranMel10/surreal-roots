import { getCurrentCustomerId } from "@/lib/customer";
import { getCustomerOrders } from "@/lib/orders/getCustomerOrders";

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pendiente de pago",
  paid: "Pagado",
  preparing: "Preparando",
  ready: "Listo",
  completed: "Completado",
  cancelled: "Cancelado",
};

export default async function PortalPedidosPage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return (
      <div className="px-6 max-w-2xl mx-auto">
        <h1 className="font-display text-2xl mb-6">Tus pedidos</h1>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">No se pudieron cargar tus pedidos. Probá de nuevo.</p>
      </div>
    );
  }

  const orders = await getCustomerOrders(customerId);

  return (
    <div className="px-6 max-w-2xl mx-auto">
      <h1 className="font-display text-2xl mb-6">Tus pedidos</h1>

      {orders.length === 0 ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Todavía no hiciste ningún pedido.</p>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-espresso-400 dark:text-espresso-100">
                  {new Date(order.createdAt).toLocaleDateString("es-SV", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                <span className="text-xs px-2 py-1 rounded-sm bg-espresso-50 dark:bg-espresso-700 text-espresso-400 dark:text-espresso-100">
                  {STATUS_LABELS[order.status] ?? order.status}
                </span>
              </div>

              <div className="grid gap-1 mb-3">
                {order.items.map((item, idx) => (
                  <p key={idx} className="text-sm">
                    {item.quantity}× {item.productName}
                  </p>
                ))}
              </div>

              <div className="flex justify-between font-medium border-t border-[var(--border)] pt-3">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
