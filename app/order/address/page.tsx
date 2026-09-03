"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AddressPage() {
  const router = useRouter();
  const [address, setAddress] = useState("");

  async function handleContinue() {
    if (!address.trim()) return;
    const res = await fetch("/order/continue", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ address }),
    });
    if (!res.ok) return;
    router.push("/checkout");
  }

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <h1 className="font-display text-2xl mb-8 text-center">¿A dónde te lo llevamos?</h1>

      <div className="max-w-md mx-auto">
        <label className="block text-sm mb-2">Dirección de entrega</label>
        <input
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Colonia, calle, referencia..."
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-3 mb-4 outline-none focus:border-clay"
        />
        <button
          onClick={handleContinue}
          className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
