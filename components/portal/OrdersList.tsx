"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { CustomerOrderSummary } from "@/lib/orders/getCustomerOrders";

const STATUS_LABELS: Record<string, string> = {
  pending_payment: "Pendiente de pago",
  paid: "Pagado",
  preparing: "Preparando",
  ready: "Listo",
  completed: "Completado",
  cancelled: "Cancelado",
  abandoned: "Pago incompleto",
};

export function OrdersList({ orders }: { orders: CustomerOrderSummary[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function resume(orderId: string) {
    setError("");
    setLoadingId(`pay-${orderId}`);
    const res = await fetch(`/api/orders/${orderId}/pay`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setLoadingId(null);

    if (!res.ok) {
      setError(data.error ?? "No se pudo abrir el pago");
      return;
    }

    if (!data.urlEnlace) {
      setError("No se pudo abrir el pago. Intentá de nuevo.");
      return;
    }

    window.location.assign(data.urlEnlace);
  }

  async function cancel(orderId: string) {
    setError("");
    setLoadingId(`cancel-${orderId}`);
    const res = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setLoadingId(null);

    if (!res.ok) {
      setError(data.error ?? "No se pudo cancelar");
      return;
    }

    router.refresh();
  }

  return (
    <div className="grid gap-4">
      {error && <p className="text-sm text-red-400">{error}</p>}

      {orders.map((order) => {
        const resumable = order.canResume;
        const busy = loadingId !== null;
        return (
          <div key={order.id} className="sr-card p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-cream/50">
                {new Date(order.createdAt).toLocaleDateString("es-SV", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </span>
              <span className="text-xs px-2 py-1 rounded-full bg-white/5 text-cream/70">
                {STATUS_LABELS[order.status] ?? order.status}
              </span>
            </div>

            <div className="grid gap-1 mb-3">
              {order.items.map((item, idx) => (
                <p key={idx} className="text-sm text-cream">
                  {item.quantity}× {item.productName}
                </p>
              ))}
            </div>

            <div className="flex justify-between font-medium border-t border-[var(--border)] pt-3 text-cream">
              <span>Total</span>
              <span>${order.total.toFixed(2)}</span>
            </div>

            {resumable && (
              <div className="grid grid-cols-2 gap-2 mt-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => resume(order.id)}
                  className="rounded-full bg-cream text-espresso-900 px-3 py-2 text-sm font-medium disabled:opacity-50"
                >
                  {loadingId === `pay-${order.id}` ? "Abriendo..." : "Pagar"}
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => cancel(order.id)}
                  className="rounded-full border border-[var(--border)] px-3 py-2 text-sm font-medium disabled:opacity-50"
                >
                  {loadingId === `cancel-${order.id}` ? "Cancelando..." : "Cancelar venta"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
