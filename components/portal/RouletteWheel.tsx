"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { RouletteResult, RouletteView } from "@/lib/roulette/spin";
import { FACT_CATEGORY_LABEL, splitFactBody } from "@/lib/roulette/categories";

const SEGMENTS = [
  { key: "p25", label: "25", icon: "☕" },
  { key: "p50", label: "50", icon: "🫘" },
  { key: "story", label: "Dato", icon: "📖" },
  { key: "p75", label: "75", icon: "🛍️" },
  { key: "hoodie", label: "Hoodie", icon: "👕" },
  { key: "p100", label: "100", icon: "★" },
  { key: "prensa", label: "Prensa", icon: "🫖" },
  { key: "p200", label: "200", icon: "🎁" },
  { key: "story2", label: "Dato", icon: "✨" },
  { key: "p50b", label: "50", icon: "☕" },
] as const;

const SLICE = 360 / SEGMENTS.length;

function segmentIndexForResult(result: RouletteResult): number {
  if (result.outcome === "story") return result.pointsAwarded % 2 === 0 ? 2 : 8;
  const pts = result.pointsAwarded;
  if (pts >= 180) return 7;
  if (pts >= 90) return 5;
  if (pts >= 70) return 3;
  if (pts >= 40) return Math.random() < 0.5 ? 4 : 1;
  return 0;
}

function ResultCopy({ result }: { result: RouletteResult }) {
  if (result.outcome === "points") {
    return <p className="text-sm text-cream/80">Ganaste {result.pointsAwarded} puntos Surreal.</p>;
  }
  if (result.outcome === "story" && result.fact) {
    const { text, question } = splitFactBody(result.fact.body);
    const category = FACT_CATEGORY_LABEL[result.fact.category] ?? result.fact.category;
    return (
      <div className="grid gap-3 text-sm text-cream/80">
        <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--gold)]">Te tocó</p>
        <p className="font-display text-2xl text-cream leading-none">{category}</p>
        <p className="text-[10px] uppercase tracking-[0.22em] text-cream/45">Dato surreal</p>
        <p className="font-medium text-cream">{result.fact.title}</p>
        <p className="whitespace-pre-line">{text}</p>
        {question ? <p className="text-cream">{question}</p> : null}
        <p className="text-[var(--gold)]">— Surreal</p>
        <Link href="/portal/biblioteca" className="sr-press inline-flex text-[var(--gold)]">
          Quedó en tu biblioteca →
        </Link>
      </div>
    );
  }
  if (result.outcome === "cashback") {
    return <p className="text-sm text-cream/80">${result.cashbackAwarded.toFixed(2)} de cashback extra.</p>;
  }
  return <p className="text-sm text-cream/80">La ruleta ya giró. Volvé mañana.</p>;
}

export function RouletteWheel({ initial }: { initial: RouletteView }) {
  const [canSpin, setCanSpin] = useState(initial.canSpin);
  const [result, setResult] = useState<RouletteResult | null>(initial.last);
  const [spinning, setSpinning] = useState(false);
  const [error, setError] = useState("");
  const [rotation, setRotation] = useState(0);

  const conic = useMemo(() => {
    const a = "#1c1510";
    const b = "#3a2818";
    const g = "#c5a572";
    const d = "#2a1c10";
    return `conic-gradient(${a} 0deg 36deg, ${g} 36deg 72deg, ${b} 72deg 108deg, ${d} 108deg 144deg, ${g} 144deg 180deg, ${a} 180deg 216deg, ${b} 216deg 252deg, ${g} 252deg 288deg, ${d} 288deg 324deg, ${a} 324deg 360deg)`;
  }, []);

  async function spin() {
    if (!canSpin || spinning) return;
    setError("");
    setSpinning(true);
    const res = await fetch("/api/roulette/spin", { method: "POST" });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setSpinning(false);
      setError(data.error ?? "No se pudo girar");
      if (data.nextAt) setCanSpin(false);
      return;
    }

    const next = data.result as RouletteResult;
    const index = segmentIndexForResult(next);
    const target = 360 * 6 + (360 - (index * SLICE + SLICE / 2));
    setRotation(target);
    window.setTimeout(() => {
      setResult(next);
      setCanSpin(false);
      setSpinning(false);
    }, 2800);
  }

  return (
    <div className="grid gap-6">
      <div className="relative mx-auto w-[min(100%,320px)] aspect-square">
        <div className="absolute left-1/2 -top-1 z-20 -translate-x-1/2 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[18px] border-l-transparent border-r-transparent border-t-[var(--gold)]" />
        <div
          className="w-full h-full rounded-full border-[10px] border-[#3d2a12] shadow-[0_18px_40px_rgba(0,0,0,0.45)] relative overflow-hidden"
          style={{
            background: conic,
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "transform 2.6s cubic-bezier(0.12, 0.75, 0.12, 1)" : "none",
          }}
        >
          {SEGMENTS.map((seg, i) => {
            const angle = i * SLICE + SLICE / 2;
            return (
              <span
                key={seg.key}
                className="absolute left-1/2 top-1/2 text-[11px] font-medium text-cream whitespace-nowrap"
                style={{
                  transform: `rotate(${angle}deg) translateY(-118px) rotate(${-angle}deg)`,
                }}
              >
                {seg.label}
              </span>
            );
          })}
          <div className="absolute inset-[32%] rounded-full bg-[#120e0b] border border-[var(--gold)]/50 grid place-items-center">
            <span className="font-display text-cream text-lg">SR</span>
          </div>
        </div>
      </div>

      {canSpin ? (
        <button
          type="button"
          onClick={() => void spin()}
          disabled={spinning}
          className="sr-press mx-auto rounded-full bg-cream text-espresso-900 px-8 py-3 text-sm font-medium disabled:opacity-50"
        >
          {spinning ? "Girando..." : "Girar ruleta"}
        </button>
      ) : (
        <p className="text-center text-sm text-cream/55">Ya giraste hoy. Volvé en 24 horas.</p>
      )}

      {error ? <p className="text-center text-sm text-red-400">{error}</p> : null}

      {result && !spinning ? (
        <div className="sr-card p-5">
          {result.outcome === "story" ? null : (
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--gold)] mb-2">Resultado</p>
          )}
          <ResultCopy result={result} />
        </div>
      ) : null}
    </div>
  );
}
