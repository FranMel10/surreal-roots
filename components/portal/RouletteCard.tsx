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

function WheelMark() {
  return (
    <div className="w-16 h-16 rounded-full border-4 border-[#3d2a12] bg-[conic-gradient(#5c3d18_0_25%,#1a120c_0_50%,#c5a572_0_75%,#2a1c10_0_100%)] relative shrink-0 shadow-inner">
      <div className="absolute inset-[22%] rounded-full bg-[#120e0b] border border-[var(--gold)]/40" />
      <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[5px] border-r-[5px] border-t-[8px] border-l-transparent border-r-transparent border-t-[var(--gold)]" />
    </div>
  );
}

function GiftMark() {
  return (
    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-lg">
      🎁
    </div>
  );
}

function ResultBody({ result }: { result: RouletteResult }) {
  if (result.outcome === "points") {
    return <p className="text-xs text-cream/70">Ganaste {result.pointsAwarded} puntos.</p>;
  }
  if (result.outcome === "story" && result.fact) {
    return (
      <div className="grid gap-1 text-xs text-cream/70">
        <p>{result.storyLine}</p>
        <p className="uppercase tracking-wide text-[var(--gold)]">
          {CATEGORY_LABEL[result.fact.category] ?? result.fact.category}
        </p>
        <Link href="/portal/biblioteca" className="text-cream">
          Ver en biblioteca
        </Link>
      </div>
    );
  }
  if (result.outcome === "cashback") {
    return <p className="text-xs text-cream/70">${result.cashbackAwarded.toFixed(2)} de cashback.</p>;
  }
  if (result.prizeCode) {
    return (
      <p className="text-xs text-cream/70">
        {result.prizeKind === "coffee" ? "Café gratis en caja." : "Descuento en caja."} Código {result.prizeCode}
      </p>
    );
  }
  return null;
}

export function RouletteCard({ initial }: { initial: RouletteView }) {
  const [canSpin, setCanSpin] = useState(initial.canSpin);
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
      if (data.nextAt) setCanSpin(false);
      return;
    }

    setResult(data.result as RouletteResult);
    setCanSpin(false);
  }

  if (canSpin) {
    return (
      <div className="sr-card p-4 flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm text-cream mb-0.5">Premio diario</p>
          <p className="text-[11px] text-cream/50 mb-3 leading-snug">Girá la ruleta y ganá puntos todos los días.</p>
          <button
            type="button"
            onClick={spin}
            disabled={loading}
            className="text-sm text-cream disabled:opacity-50"
          >
            {loading ? "Girando..." : "Girar ruleta →"}
          </button>
          {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
        </div>
        <WheelMark />
      </div>
    );
  }

  return (
    <div className="sr-card p-4 flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm text-cream mb-0.5">Volvé mañana</p>
        <p className="text-[11px] text-cream/50 mb-2">Ya giraste hoy.</p>
        {result ? <ResultBody result={result} /> : <p className="text-xs text-cream/55">Próximo giro en 24 horas.</p>}
        {error && <p className="text-xs text-red-400 mt-2">{error}</p>}
      </div>
      <GiftMark />
    </div>
  );
}
