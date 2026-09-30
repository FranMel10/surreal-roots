"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export function HeroCard() {
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const href = fulfillment === "pickup" ? "/order/location?next=/menu" : "/order/address?next=/menu";

  return (
    <div className="sr-card relative overflow-hidden min-h-[280px] sm:min-h-[240px]">
      <Image
        src="/images/hero-cat-bags-dark.jpg"
        alt="El gato de Surreal Roots ofreciendo Clásico, Pacamara y Elixir de Otoño"
        fill
        sizes="(max-width: 672px) 100vw, 672px"
        className="object-cover object-[78%_center] sm:object-[82%_center]"
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#120e0b] via-[#120e0b]/88 to-[#120e0b]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#120e0b]/80 via-transparent to-[#120e0b]/40" />

      <div className="relative z-10 p-5 flex flex-col gap-4 max-w-[17.5rem] sm:max-w-[20rem]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--gold)] mb-2">Pedí tu café</p>
          <h2 className="font-display text-[26px] sm:text-[28px] leading-[1.15] text-cream">
            ¿Qué vas a
            <br />
            ordenar hoy?
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full">
          <button
            type="button"
            onClick={() => setFulfillment("pickup")}
            className={`sr-press inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs border ${
              fulfillment === "pickup"
                ? "bg-cream/15 border-cream/50 text-cream"
                : "border-white/15 text-cream/70 bg-[#120e0b]/40"
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 8h12l-1 11H7L6 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            Pickup / Recogida
          </button>
          <button
            type="button"
            onClick={() => setFulfillment("delivery")}
            className={`sr-press inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs border ${
              fulfillment === "delivery"
                ? "bg-cream/15 border-cream/50 text-cream"
                : "border-white/15 text-cream/70 bg-[#120e0b]/40"
            }`}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 7h11v8H3z" />
              <path d="M14 11h4l3 3v1h-7" />
              <circle cx="7" cy="18" r="1.6" />
              <circle cx="17" cy="18" r="1.6" />
            </svg>
            Delivery
          </button>
        </div>

        <Link
          href={href}
          className="sr-press inline-flex w-fit items-center justify-center gap-2 rounded-full bg-cream text-espresso-900 px-5 py-2.5 text-sm font-medium"
        >
          Ordenar ahora
          <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
