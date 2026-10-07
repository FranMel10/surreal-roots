"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";
import { safeInternalPath } from "@/lib/paths";
import { OrderBackLink } from "@/components/order/OrderBackLink";
import { DeliveryNotice } from "@/components/order/DeliveryNotice";

function AddressForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeInternalPath(searchParams.get("next"), "/checkout");
  const [address, setAddress] = useState("");

  async function handleContinue() {
    if (!address.trim()) return;
    const res = await fetch("/order/continue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address, next }),
    });
    if (!res.ok) return;
    const data = (await res.json()) as { next?: string };
    router.push(safeInternalPath(data.next, next));
  }

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <OrderBackLink href={`/order?next=${encodeURIComponent(next)}`} label="Volver" />
      <h1 className="font-display text-2xl mb-8 text-center">¿A dónde te lo llevamos?</h1>

      <div className="max-w-md mx-auto">
        <div className="mb-4">
          <DeliveryNotice />
        </div>
        <label className="block text-sm mb-2">Dirección de entrega</label>
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Colonia, calle, referencia..."
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-3 mb-4 outline-none focus:border-clay"
        />
        <button
          type="button"
          onClick={handleContinue}
          className="sr-press w-full rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}

export default function AddressPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] px-6 py-12 text-center text-sm text-espresso-400">
          Cargando...
        </div>
      }
    >
      <AddressForm />
    </Suspense>
  );
}
