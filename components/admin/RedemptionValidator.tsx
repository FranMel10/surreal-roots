"use client";

import { useState } from "react";

type ValidationResult = {
  ok: boolean;
  message: string;
  detail?: {
    kind: "benefit" | "reward" | "fair_coffee" | "birthday" | "roulette_coffee" | "roulette_discount";
    customerName: string | null;
    itemTitle: string;
    extra: string;
  };
};

export function RedemptionValidator() {
  const [code, setCode] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ValidationResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setResult(null);

    const res = await fetch("/api/admin/redemptions/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: code.trim(), note: note.trim() }),
    });

    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setResult({ ok: false, message: data.error ?? "No se pudo validar el código" });
      return;
    }

    setResult({ ok: true, message: data.message, detail: data.detail });
    setCode("");
    setNote("");
  }

  return (
    <div className="grid gap-6">
      <form onSubmit={handleSubmit} className="grid gap-3">
        <div>
          <label className="block text-sm mb-1">Código del cliente</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="SR-4F2K9"
            autoFocus
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-3 font-display text-xl tracking-widest outline-none focus:border-clay"
          />
          <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-1">
            Funciona para café de feria, cumple, ruleta, recompensas y aliados.
          </p>
        </div>

        <div>
          <label className="block text-sm mb-1">Nota (opcional)</label>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Quién validó, sucursal, monto..."
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
        >
          {loading ? "Validando..." : "Validar y marcar como usado"}
        </button>
      </form>

      {result && (
        <div
          className={`rounded-md border p-5 ${
            result.ok ? "border-green-600 bg-green-50 dark:bg-espresso-700" : "border-red-600 bg-red-50 dark:bg-espresso-700"
          }`}
        >
          <p className={`font-medium ${result.ok ? "text-green-800 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
            {result.ok ? "✓ " : "✕ "}
            {result.message}
          </p>

          {result.detail && (
            <div className="text-sm mt-2 grid gap-0.5 text-espresso-400 dark:text-espresso-100">
              <p>Cliente: {result.detail.customerName ?? "sin nombre"}</p>
              <p>
                {result.detail.kind === "fair_coffee" ||
                result.detail.kind === "birthday" ||
                result.detail.kind === "roulette_coffee" ||
                result.detail.kind === "roulette_discount"
                  ? "Oferta"
                  : result.detail.kind === "reward"
                    ? "Recompensa"
                    : "Beneficio"}
                : {result.detail.itemTitle}
              </p>
              <p>
                {result.detail.kind === "fair_coffee" ||
                result.detail.kind === "birthday" ||
                result.detail.kind === "roulette_coffee" ||
                result.detail.kind === "roulette_discount"
                  ? "Uso"
                  : result.detail.kind === "reward"
                    ? "Costo"
                    : "Negocio"}
                : {result.detail.extra}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}