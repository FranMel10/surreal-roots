import { getCurrentCustomerId } from "@/lib/customer";
import { getCustomerOrders } from "@/lib/orders/getCustomerOrders";
import { OrdersList } from "@/components/portal/OrdersList";
import { CUSTOMER_ORDERS_WINDOW_DAYS } from "@/lib/orders/window";

export default async function PortalPedidosPage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return (
      <div className="px-5 max-w-2xl mx-auto">
        <h1 className="font-display text-2xl mb-6">Tus pedidos</h1>
        <p className="text-sm text-cream/50">No se pudieron cargar tus pedidos. Probá de nuevo.</p>
      </div>
    );
  }

  const orders = await getCustomerOrders(customerId);

  return (
    <div className="px-5 max-w-2xl mx-auto">
      <h1 className="font-display text-2xl mb-1">Tus pedidos</h1>
      <p className="text-sm text-cream/50 mb-6">
        Los últimos {CUSTOMER_ORDERS_WINDOW_DAYS} días. Si no terminaste de pagar, tocá el pedido y
        seguís en Wompi — no hace falta armar el carrito de nuevo.
      </p>

      {orders.length === 0 ? (
        <p className="text-sm text-cream/50">No hay pedidos en los últimos {CUSTOMER_ORDERS_WINDOW_DAYS} días.</p>
      ) : (
        <OrdersList orders={orders} />
      )}
    </div>
  );
}
