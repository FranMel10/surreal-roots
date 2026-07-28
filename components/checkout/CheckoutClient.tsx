"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart/CartContext";

export function CheckoutClient({ fulfillmentLabel }: { fulfillmentLabel: string }) {
  const { items, subtotal, updateQuantity, removeItem, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleConfirm() {
    setError("");
    setLoading(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "No se pudo confirmar el pedido");
      return;
    }

    const { urlEnlace } = await res.json();

    if (!urlEnlace) {
      // La orden ya quedó guardada (pending_payment) del lado del servidor;
      // no navegamos ni limpiamos el carrito para permitir reintentar.
      setError("No se pudo procesar el pago. Intentá de nuevo en unos segundos.");
      return;
    }

    clear();
    window.location.assign(urlEnlace);
  }

  if (items.length === 0) {
    return (
      <div className="px-6 py-12 text-center">
        <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-4">Tu carrito está vacío.</p>
        <button
          onClick={() => router.push("/menu")}
          className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium"
        >
          Volver al menú
        </button>
      </div>
    );
  }

  return (
    <div className="px-6 py-8 max-w-xl mx-auto">
      <h1 className="font-display text-2xl mb-1">Confirmá tu pedido</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6">{fulfillmentLabel}</p>

      <div className="grid gap-4 mb-6">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
            <div>
              <p className="font-medium text-sm">{item.name}</p>
              <p className="text-xs text-espresso-400 dark:text-espresso-100">${item.price.toFixed(2)} c/u</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                className="w-7 h-7 rounded-sm border border-[var(--border)]"
              >
                −
              </button>
              <span className="w-5 text-center text-sm">{item.quantity}</span>
              <button
                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                className="w-7 h-7 rounded-sm border border-[var(--border)]"
              >
                +
              </button>
              <button
                onClick={() => removeItem(item.productId)}
                className="text-xs text-espresso-400 dark:text-espresso-100 ml-1"
              >
                Quitar
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between text-base font-medium mb-6">
        <span>Subtotal</span>
        <span>${subtotal.toFixed(2)}</span>
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <button
        onClick={handleConfirm}
        disabled={loading}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Confirmando..." : "Confirmar pedido"}
      </button>
    </div>
  );
}
