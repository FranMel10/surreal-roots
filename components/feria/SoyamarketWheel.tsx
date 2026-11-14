"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const PRIZES = {
  sticker: {
    kicker: "Te tocó",
    title: "Sticker",
    body: "Un sticker Surreal Roots. Pedilo en el stand y te lo damos.",
  },
  discount: {
    kicker: "Te tocó",
    title: "10% de descuento",
    body: "En cualquier compra, con cualquier forma de pago.",
  },
  ticket: {
    kicker: "Te tocó",
    title: "Ticket extra",
    body: "Un ticket extra por tu compra. Pedilo en el stand.",
  },
  surprise: {
    kicker: "Te tocó",
    title: "Sorpresita",
    body: "Una sorpresita de la casa. Pedila en el stand y te la damos.",
  },
} as const;

type PrizeId = keyof typeof PRIZES;

const SEGMENTS: { key: string; prize: PrizeId; wheel: string; ink: "light" | "dark"; color: string }[] = [
  { key: "sticker-1", prize: "sticker", wheel: "Sticker", ink: "light", color: "#1c1510" },
  { key: "off-1", prize: "discount", wheel: "10%", ink: "dark", color: "#c5a572" },
  { key: "ticket-1", prize: "ticket", wheel: "Ticket", ink: "light", color: "#3a2818" },
  { key: "surprise-1", prize: "surprise", wheel: "Sorpresa", ink: "light", color: "#8f4e32" },
  { key: "sticker-2", prize: "sticker", wheel: "Sticker", ink: "light", color: "#2a1c10" },
  { key: "off-2", prize: "discount", wheel: "10%", ink: "dark", color: "#c5a572" },
  { key: "ticket-2", prize: "ticket", wheel: "Ticket", ink: "light", color: "#1c1510" },
  { key: "surprise-2", prize: "surprise", wheel: "Sorpresa", ink: "light", color: "#8f4e32" },
];

const SLICE = 360 / SEGMENTS.length;
const SPIN_MS = 2600;

function landingFor(index: number) {
  return (360 - (index * SLICE + SLICE / 2) + 360) % 360;
}

export function SoyamarketWheel() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [duration, setDuration] = useState(SPIN_MS);
  const [prize, setPrize] = useState<PrizeId | null>(null);
  const timer = useRef<number | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  const conic = useMemo(
    () =>
      `conic-gradient(${SEGMENTS.map((seg, i) => `${seg.color} ${i * SLICE}deg ${(i + 1) * SLICE}deg`).join(", ")})`,
    [],
  );

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (!prize) return;
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [prize]);

  function spin() {
    if (spinning || prize) return;
    const index = Math.floor(Math.random() * SEGMENTS.length);
    const nextPrize = SEGMENTS[index].prize;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motionMs = reduce ? 450 : SPIN_MS;

    setDuration(motionMs);
    setSpinning(true);
    setRotation((current) => {
      const currentMod = ((current % 360) + 360) % 360;
      let delta = landingFor(index) - currentMod;
      if (delta <= 0) delta += 360;
      return current + 360 * (reduce ? 1 : 5) + delta;
    });

    timer.current = window.setTimeout(() => {
      setPrize(nextPrize);
      setSpinning(false);
    }, motionMs + 120);
  }

  function nextPerson() {
    if (spinning) return;
    setPrize(null);
  }

  const copy = prize ? PRIZES[prize] : null;

  return (
    <div className="grid gap-6">
      <div className="relative mx-auto w-[min(100%,420px)] aspect-square select-none">
        <div
          className="absolute left-1/2 -top-1 z-20 -translate-x-1/2 w-0 h-0 border-l-[14px] border-r-[14px] border-t-[22px] border-l-transparent border-r-transparent border-t-[var(--gold)]"
          aria-hidden
        />
        <div
          className="w-full h-full rounded-full border-[10px] border-[#3d2a12] shadow-[0_18px_40px_rgba(0,0,0,0.45)] relative overflow-hidden"
          style={{
            background: conic,
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? `transform ${duration}ms cubic-bezier(0.12, 0.75, 0.12, 1)` : "none",
          }}
          aria-hidden
        >
          {SEGMENTS.map((seg, i) => {
            const angle = i * SLICE + SLICE / 2;
            return (
              <div key={seg.key} className="absolute inset-0" style={{ transform: `rotate(${angle}deg)` }}>
                <span
                  className={`absolute left-1/2 top-[12%] -translate-x-1/2 text-[13px] sm:text-sm font-semibold tracking-wide ${
                    seg.ink === "dark" ? "text-espresso-900" : "text-cream"
                  }`}
                >
                  {seg.wheel}
                </span>
              </div>
            );
          })}
          <div className="absolute inset-[32%] rounded-full bg-[#120e0b] border border-[var(--gold)]/50 grid place-items-center">
            <span className="font-display text-cream text-2xl tracking-wide">SR</span>
          </div>
        </div>
      </div>

      {prize && copy ? (
        <div ref={resultRef} className="grid gap-4" aria-live="polite">
          <div className="sr-card p-6 text-center">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--gold)] mb-2">{copy.kicker}</p>
            <p className="font-display text-4xl text-cream leading-none mb-3">{copy.title}</p>
            <p className="text-sm text-cream/80">{copy.body}</p>
            <p className="mt-4 text-xs text-cream/45">Mostrá esta pantalla en el stand para reclamarlo.</p>
          </div>
          <button
            type="button"
            onClick={nextPerson}
            className="sr-press mx-auto rounded-full border border-[var(--gold)]/70 text-[var(--gold)] px-8 py-3 text-sm font-medium"
          >
            Siguiente persona
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          className="sr-press mx-auto rounded-full bg-cream text-espresso-900 px-8 py-3 text-sm font-medium disabled:opacity-50"
        >
          {spinning ? "Girando..." : "Girar ruleta"}
        </button>
      )}
    </div>
  );
}
