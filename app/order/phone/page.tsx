"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";

function PhoneForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleContinue() {
    setError("");
    if (!/^\+\d{8,15}$/.test(phone)) {
      setError("Ingresá tu número en formato internacional, ej: +50370000000");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/auth/start-verification", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber: phone }),
    });
    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "No se pudo generar el código");
      return;
    }

    const { verificationId, whatsappLink } = await res.json();
    const qs = new URLSearchParams(params.toString());
    qs.set("verificationId", verificationId);
    qs.set("waLink", whatsappLink);
    router.push(`/order/verify?${qs.toString()}`);
  }

  return (
    <div className="max-w-md mx-auto">
      <input
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="+503 7000 0000"
        className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-3 mb-2 outline-none focus:border-clay"
      />
      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      <button
        onClick={handleContinue}
        disabled={loading}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Generando..." : "Continuar"}
      </button>
    </div>
  );
}

export default function PhonePage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <h1 className="font-display text-2xl mb-2 text-center">Tu número de WhatsApp</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8">
        Lo usamos para crear tu perfil y acumular tus puntos
      </p>
      <Suspense>
        <PhoneForm />
      </Suspense>
    </div>
  );
}
