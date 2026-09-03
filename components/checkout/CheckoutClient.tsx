"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart/CartContext";

type Preview = {
  subtotal: number;
  firstPoundDiscount: number;
  cashbackApplied: number;
  total: number;
  firstPoundEligible: boolean;
  cashbackBalance: number;
};

export function CheckoutClient({
  fulfillmentLabel,
  cashbackBalance,
}: {
  fulfillmentLabel: string;
  cashbackBalance: number;
}) {
  const { items, subtotal, updateQuantity, removeItem, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [applyCashback, setApplyCashback] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);

  useEffect(() => {
    if (items.length === 0) {
      setPreview(null);
      return;
    }

    const controller = new AbortController();

    async function loadPreview() {
      const res = await fetch("/api/orders/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          applyCashback,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as Preview;
      setPreview(data);
    }

    loadPreview().catch(() => {
      // preview es informativa; el POST de confirmación recalcula igual
    });

    return () => controller.abort();
  }, [items, applyCashback]);

  async function handleConfirm() {
    setError("");
    setLoading(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applyCashback,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "No se pudo confirmar el pedido");
      return;
    }

    const { urlEnlace, alreadyPaid, orderId } = await res.json();

    if (alreadyPaid && orderId) {
      clear();
      router.push(`/confirmacion/${orderId}`);
      return;
    }

    if (!urlEnlace) {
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

  const shownSubtotal = preview?.subtotal ?? subtotal;
  const poundDiscount = preview?.firstPoundDiscount ?? 0;
  const cashbackUsed = preview?.cashbackApplied ?? 0;
  const shownTotal = preview?.total ?? shownSubtotal;
  const availableCashback = preview?.cashbackBalance ?? cashbackBalance;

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

      <div className="grid gap-2 mb-6 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>${shownSubtotal.toFixed(2)}</span>
        </div>
        {poundDiscount > 0 && (
          <div className="flex justify-between text-clay">
            <span>15% primera libra</span>
            <span>−${poundDiscount.toFixed(2)}</span>
          </div>
        )}
        {cashbackUsed > 0 && (
          <div className="flex justify-between text-clay">
            <span>Cashback</span>
            <span>−${cashbackUsed.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-base font-medium pt-2 border-t border-[var(--border)]">
          <span>Total</span>
          <span>${shownTotal.toFixed(2)}</span>
        </div>
      </div>

      {availableCashback > 0 && (
        <label className="flex items-start gap-3 mb-6 rounded-md border border-[var(--border)] bg-[var(--card)] p-4 text-sm">
          <input
            type="checkbox"
            className="mt-1"
            checked={applyCashback}
            onChange={(e) => setApplyCashback(e.target.checked)}
          />
          <span>
            Usar cashback (${availableCashback.toFixed(2)} disponible).
            Se descuenta de este pedido; no es el café de feria ni el 15% de la libra.
          </span>
        </label>
      )}

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <button
        onClick={handleConfirm}
        disabled={loading}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Confirmando..." : shownTotal <= 0 ? "Confirmar pedido" : "Confirmar pedido"}
      </button>
    </div>
  );
}
