"use client";

import { useState } from "react";
import Link from "next/link";
import type { RouletteResult, RouletteView } from "@/lib/roulette/spin";

const CATEGORY_LABEL: Record<string, string> = {
  cafe: "Café",
  arte: "Arte",
  psicologia: "Psicología",
  musica: "Música",
  historia: "Historia",
  cine: "Cine",
};

function ResultBody({ result }: { result: RouletteResult }) {
  if (result.outcome === "points") {
    return <p className="text-sm">Sumaste {result.pointsAwarded} puntos. Los premios gordos casi no salen: son cada 5.000 giros entre todas las personas.</p>;
  }
  if (result.outcome === "story" && result.fact) {
    return (
      <div className="grid gap-2 text-sm">
        <p>{result.storyLine}</p>
        <p className="text-xs uppercase tracking-wide text-clay">
          {CATEGORY_LABEL[result.fact.category] ?? result.fact.category}
        </p>
        <p className="font-medium">{result.fact.title}</p>
        <p className="text-espresso-400 dark:text-espresso-100">{result.fact.body}</p>
        <Link href="/portal/biblioteca" className="text-clay">
          Ver en tu biblioteca
        </Link>
      </div>
    );
  }
  if (result.outcome === "cashback") {
    return (
      <p className="text-sm">
        El universo aflojó: ${result.cashbackAwarded.toFixed(2)} de cashback. Eso pasa una vez cada 5.000 giros globales.
      </p>
    );
  }
  if (result.prizeCode) {
    return (
      <div className="grid gap-2 text-sm">
        <p>
          {result.prizeKind === "coffee"
            ? "Café gratis en caja. Un uso. No es el de feria."
            : "Descuento en caja. Un uso. No es el 15% de la libra."}
        </p>
        <p className="font-display text-xl tracking-widest">{result.prizeCode}</p>
      </div>
    );
  }
  return null;
}

export function RouletteCard({ initial }: { initial: RouletteView }) {
  const [canSpin, setCanSpin] = useState(initial.canSpin);
  const [nextAt, setNextAt] = useState(initial.nextAt);
  const [result, setResult] = useState<RouletteResult | null>(initial.last);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function spin() {
    setError("");
    setLoading(true);
    const res = await fetch("/api/roulette/spin", { method: "POST" });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo girar");
      if (data.nextAt) {
        setCanSpin(false);
        setNextAt(data.nextAt);
      }
      return;
    }

    setResult(data.result as RouletteResult);
    setCanSpin(false);
    setNextAt(new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString());
  }

  const nextLabel = nextAt
    ? new Date(nextAt).toLocaleString("es-SV", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 text-center grid gap-3">
      <p className="font-medium">Ruleta Surreal</p>
      <p className="text-sm text-espresso-400 dark:text-espresso-100">
        Una vez cada 24 horas. Casi siempre puntos o una historia. Cashback, café o descuento: cada 5.000 giros de
        todo el mundo.
      </p>
      {canSpin ? (
        <button
          type="button"
          onClick={spin}
          disabled={loading}
          className="inline-block rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-2 text-sm font-medium disabled:opacity-50"
        >
          {loading ? "Girando..." : "Girar"}
        </button>
      ) : (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Próximo giro {nextLabel ? `el ${nextLabel}` : "en 24 horas"}.
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {result && (
        <div className="text-left rounded-sm border border-[var(--border)] p-4">
          <ResultBody result={result} />
        </div>
      )}
    </div>
  );
}
