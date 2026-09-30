"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export function HeroCard() {
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const href = fulfillment === "pickup" ? "/order/location?next=/menu" : "/order/address?next=/menu";

  return (
    <div className="sr-card relative overflow-hidden p-5 min-h-[220px]">
      <div className="relative z-10 max-w-[58%]">
        <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--gold)] mb-2">Pedí tu café</p>
        <h2 className="font-display text-[28px] leading-[1.15] text-cream mb-4">
          ¿Qué vas a
          <br />
          ordenar hoy?
        </h2>

        <div className="flex gap-2 mb-4">
          <button
            type="button"
            onClick={() => setFulfillment("pickup")}
            className={`sr-press inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs border ${
              fulfillment === "pickup"
                ? "bg-cream/10 border-cream/40 text-cream"
                : "border-white/10 text-cream/55"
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
            className={`sr-press inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs border ${
              fulfillment === "delivery"
                ? "bg-cream/10 border-cream/40 text-cream"
                : "border-white/10 text-cream/55"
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
          className="sr-press inline-flex items-center justify-center gap-2 rounded-full bg-cream text-espresso-900 px-5 py-2.5 text-sm font-medium"
        >
          Ordenar ahora
          <span aria-hidden>→</span>
        </Link>
      </div>

      <div className="absolute -right-4 -bottom-6 w-[54%] h-[115%] pointer-events-none">
        <Image
          src="/images/hero-cat-bags.jpg"
          alt="El gato de Surreal Roots ofreciendo Clásico, Pacamara y Elixir de Otoño"
          fill
          sizes="(max-width: 672px) 55vw, 320px"
          className="object-contain object-right-bottom"
          priority
        />
      </div>
    </div>
  );
}
