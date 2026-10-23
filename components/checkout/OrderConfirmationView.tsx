import type { OrderConfirmationData } from "@/lib/orders/getOrderConfirmation";

export function OrderConfirmationView({ order, items, locationName }: OrderConfirmationData) {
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
          {items.map((item, idx) => (
            <div key={idx} className="flex justify-between text-sm">
              <span>
                {item.quantity}× {item.productName}
              </span>
              <span>${(item.unitPrice * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>
        {Number(order.voucher_discount) > 0 && (
          <div className="flex justify-between text-sm text-clay mb-2">
            <span>Voucher {order.voucher_code}</span>
            <span>−${Number(order.voucher_discount).toFixed(2)}</span>
          </div>
        )}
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
