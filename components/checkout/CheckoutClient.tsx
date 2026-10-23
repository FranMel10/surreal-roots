"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart/CartContext";
import { normalizeContactPhone } from "@/lib/orders/contactPhone";
import { ConsentChecks } from "@/components/legal/ConsentChecks";
import { DeliveryNotice } from "@/components/order/DeliveryNotice";
import { DirectionsLink } from "@/components/order/DirectionsLink";

type Preview = {
  subtotal: number;
  firstPoundDiscount: number;
  voucherDiscount: number;
  voucherCode: string | null;
  voucherName: string | null;
  cashbackApplied: number;
  total: number;
  firstPoundEligible: boolean;
  cashbackBalance: number;
};

type UnpaidOrder = {
  orderId: string;
  subtotal: number;
  firstPoundDiscount: number;
  voucherDiscount: number;
  voucherCode: string | null;
  cashbackApplied: number;
  total: number;
};

export function CheckoutClient({
  fulfillmentLabel,
  isDelivery,
  directionsUrl = null,
  cashbackBalance,
  unpaidOrder = null,
}: {
  fulfillmentLabel: string;
  isDelivery: boolean;
  directionsUrl?: string | null;
  cashbackBalance: number;
  unpaidOrder?: UnpaidOrder | null;
}) {
  const { items, subtotal, updateQuantity, removeItem, clear } = useCart();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [applyCashback, setApplyCashback] = useState(false);
  const [voucherInput, setVoucherInput] = useState("");
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const [voucherNote, setVoucherNote] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [previewTick, setPreviewTick] = useState(0);
  const [pendingPay, setPendingPay] = useState<UnpaidOrder | null>(unpaidOrder);
  const [payUrl, setPayUrl] = useState<string | null>(null);
  const submitting = useRef(false);

  useEffect(() => {
    if (pendingPay || items.length === 0) {
      if (items.length === 0 && !pendingPay) setPreview(null);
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
          voucherCode,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (voucherCode) {
          setVoucherNote(data.error ?? "Ese código no aplica");
          setVoucherCode(null);
        }
        return;
      }
      const data = (await res.json()) as Preview;
      if (voucherCode) setVoucherNote("");
      setPreview(data);
    }

    loadPreview().catch(() => {
      // preview es informativa; el POST de confirmación recalcula igual
    });

    return () => controller.abort();
  }, [items, applyCashback, voucherCode, previewTick, pendingPay]);

  async function handleConfirm() {
    if (submitting.current) return;
    submitting.current = true;
    setError("");

    const phone = normalizeContactPhone(contactPhone);
    if (!phone) {
      submitting.current = false;
      setError("Necesitamos un número de El Salvador, 8 dígitos, para contactarte.");
      return;
    }
    if (!acceptTerms) {
      submitting.current = false;
      setError("Tenés que aceptar los términos y la política de privacidad.");
      return;
    }

    setLoading(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        applyCashback,
        voucherCode,
        contactPhone: phone,
        acceptTerms,
        marketingOptIn,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      }),
    });

    setLoading(false);

    if (!res.ok) {
      submitting.current = false;
      const data = await res.json();
      setError(data.error ?? "No se pudo confirmar el pedido");
      return;
    }

    const { urlEnlace, alreadyPaid, orderId } = await res.json();

    if (alreadyPaid && orderId) {
      submitting.current = false;
      clear();
      router.push(`/confirmacion/${orderId}`);
      return;
    }

    if (!urlEnlace || !orderId) {
      submitting.current = false;
      setError("No se pudo abrir el pago. Tu cashback sigue disponible.");
      return;
    }

    setPayUrl(urlEnlace);
    setPendingPay({
      orderId,
      subtotal: preview?.subtotal ?? subtotal,
      firstPoundDiscount: preview?.firstPoundDiscount ?? 0,
      voucherDiscount: preview?.voucherDiscount ?? 0,
      voucherCode: preview?.voucherCode ?? voucherCode,
      cashbackApplied: preview?.cashbackApplied ?? 0,
      total: preview?.total ?? subtotal,
    });
    submitting.current = false;
  }

  async function goToWompi() {
    if (!pendingPay) return;
    if (payUrl) {
      clear();
      window.location.assign(payUrl);
      return;
    }
    setError("");
    setLoading(true);
    const res = await fetch(`/api/orders/${pendingPay.orderId}/pay`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok || !data.urlEnlace) {
      setError(data.error ?? "No se pudo abrir el pago");
      return;
    }
    clear();
    window.location.assign(data.urlEnlace);
  }

  async function cancelPendingPay() {
    if (!pendingPay) return;
    setError("");
    setLoading(true);
    const res = await fetch(`/api/orders/${pendingPay.orderId}/cancel`, { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "No se pudo cancelar el pedido");
      return;
    }
    setPendingPay(null);
    setPayUrl(null);
    setPreviewTick((n) => n + 1);
    router.refresh();
  }

  if (pendingPay) {
    return (
      <div className="px-6 py-8 max-w-xl mx-auto">
        <h1 className="font-display text-2xl mb-2">¿Seguimos al pago?</h1>
        <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-4">
          Este pedido ya está armado. Si cancelás, el cashback vuelve a tu billetera y el código de
          descuento queda libre. Si seguís, te llevamos a Wompi con ese mismo total.
        </p>
        <div className="grid gap-2 mb-6 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>${pendingPay.subtotal.toFixed(2)}</span>
          </div>
          {pendingPay.firstPoundDiscount > 0 && (
            <div className="flex justify-between text-clay">
              <span>15% primera libra</span>
              <span>−${pendingPay.firstPoundDiscount.toFixed(2)}</span>
            </div>
          )}
          {pendingPay.voucherDiscount > 0 && (
            <div className="flex justify-between text-clay">
              <span>Voucher {pendingPay.voucherCode}</span>
              <span>−${pendingPay.voucherDiscount.toFixed(2)}</span>
            </div>
          )}
          {pendingPay.cashbackApplied > 0 && (
            <div className="flex justify-between text-clay">
              <span>Cashback</span>
              <span>−${pendingPay.cashbackApplied.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-medium pt-2 border-t border-[var(--border)]">
            <span>Total a pagar</span>
            <span>${pendingPay.total.toFixed(2)}</span>
          </div>
        </div>
        {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
        <div className="grid gap-3">
          <button
            type="button"
            onClick={goToWompi}
            disabled={loading}
            className="w-full rounded-full bg-cream text-espresso-900 px-6 py-3 font-medium disabled:opacity-50"
          >
            {loading ? "Abriendo pago..." : "Ir a pagar"}
          </button>
          <button
            type="button"
            onClick={cancelPendingPay}
            disabled={loading}
            className="w-full rounded-full border border-[var(--border)] px-6 py-3 font-medium disabled:opacity-50"
          >
            {loading ? "Cancelando..." : "Cancelar venta"}
          </button>
        </div>
      </div>
    );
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
  const voucherDiscount = preview?.voucherDiscount ?? 0;
  const appliedVoucherCode = preview?.voucherCode ?? null;
  const cashbackUsed = preview?.cashbackApplied ?? 0;
  const shownTotal = preview?.total ?? shownSubtotal;
  const availableCashback = preview?.cashbackBalance ?? cashbackBalance;

  return (
    <div className="px-6 py-8 max-w-xl mx-auto">
      <h1 className="font-display text-2xl mb-1">Confirmá tu pedido</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-2">{fulfillmentLabel}</p>
      <label className="block mb-6">
        <span className="block text-sm mb-2">Número de contacto</span>
        <input
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          placeholder="7777 1234"
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-3 outline-none focus:border-clay"
        />
        <span className="block text-xs text-espresso-400 dark:text-espresso-100 mt-2">
          {isDelivery
            ? "Te llamamos o te escribimos para la entrega."
            : "Te avisamos cuando podés pasar a recoger."}
        </span>
      </label>
      {isDelivery ? <div className="mb-6"><DeliveryNotice /></div> : null}
      {directionsUrl ? (
        <DirectionsLink href={directionsUrl} className="sr-press inline-flex text-sm text-clay mb-6" />
      ) : (
        <div className="mb-6" />
      )}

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

      <form
        className="mb-6 rounded-md border border-[var(--border)] bg-[var(--card)] p-4"
        onSubmit={(event) => {
          event.preventDefault();
          setVoucherNote("");
          setVoucherCode(voucherInput.trim() || null);
        }}
      >
        <label className="block text-sm mb-2" htmlFor="voucher-code">
          Código de descuento
        </label>
        <div className="flex gap-2">
          <input
            id="voucher-code"
            value={voucherInput}
            onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
            autoComplete="off"
            spellCheck={false}
            placeholder="TU CÓDIGO"
            className="min-w-0 flex-1 rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 uppercase outline-none focus:border-clay"
          />
          <button
            type="submit"
            className="rounded-sm border border-[var(--border)] px-3 py-2 text-sm font-medium"
          >
            Aplicar
          </button>
        </div>
        <p className="mt-2 text-xs text-espresso-400 dark:text-espresso-100">
          Un solo código por pedido. No se combina con otro voucher.
        </p>
        {appliedVoucherCode && voucherDiscount > 0 && (
          <button
            type="button"
            onClick={() => {
              setVoucherInput("");
              setVoucherCode(null);
              setVoucherNote("");
            }}
            className="mt-2 text-xs text-clay"
          >
            Quitar {appliedVoucherCode}
          </button>
        )}
        {voucherNote && <p className="mt-2 text-sm text-red-600">{voucherNote}</p>}
      </form>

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
        {voucherDiscount > 0 && (
          <div className="flex justify-between text-clay">
            <span>Voucher {appliedVoucherCode}</span>
            <span>−${voucherDiscount.toFixed(2)}</span>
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

      <div className="mb-6">
        <ConsentChecks
          terms={acceptTerms}
          marketing={marketingOptIn}
          onTerms={setAcceptTerms}
          onMarketing={setMarketingOptIn}
        />
      </div>

      {error && <p className="text-sm text-red-600 mb-4">{error}</p>}

      <button
        onClick={handleConfirm}
        disabled={loading}
        className="w-full rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Preparando..." : "Continuar"}
      </button>
      <button
        type="button"
        onClick={() => router.push("/menu")}
        disabled={loading}
        className="w-full mt-3 rounded-full border border-[var(--border)] px-6 py-3 text-sm font-medium disabled:opacity-50"
      >
        Cancelar venta
      </button>
    </div>
  );
}
