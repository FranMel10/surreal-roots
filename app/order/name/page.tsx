"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, Suspense } from "react";

function NameForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleContinue() {
    setError("");
    if (!name.trim()) {
      setError("Ingresá tu nombre");
      return;
    }
    setLoading(true);
    const res = await fetch("/api/customer/update-name", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "No se pudo guardar tu nombre");
      return;
    }

    router.push("/menu");
  }

  return (
    <div className="max-w-md mx-auto">
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Tu nombre"
        className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-3 mb-2 outline-none focus:border-clay"
      />
      {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
      <button
        onClick={handleContinue}
        disabled={loading}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Guardando..." : "Continuar"}
      </button>
    </div>
  );
}

export default function NamePage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <h1 className="font-display text-2xl mb-2 text-center">¿Cómo te llamás?</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8">
        Así te vamos a saludar cada vez que entrés
      </p>
      <Suspense>
        <NameForm />
      </Suspense>
    </div>
  );
}