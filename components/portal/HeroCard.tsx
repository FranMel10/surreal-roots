"use client";

import { useState } from "react";
import Link from "next/link";

export function HeroCard() {
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const href = fulfillment === "pickup" ? "/order/location?next=/menu" : "/order/address?next=/menu";

  return (
    <div className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 p-6">
      <h2 className="font-display text-xl mb-4">¿Qué vas a tomar hoy?</h2>

      <div className="inline-flex rounded-full border border-cream/30 dark:border-espresso-900/20 p-1 mb-4">
        <button
          type="button"
          onClick={() => setFulfillment("pickup")}
          className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
            fulfillment === "pickup" ? "bg-cream text-espresso-900 dark:bg-espresso-900 dark:text-cream" : ""
          }`}
        >
          Pickup
        </button>
        <button
          type="button"
          onClick={() => setFulfillment("delivery")}
          className={`px-4 py-1.5 rounded-full text-sm transition-colors ${
            fulfillment === "delivery" ? "bg-cream text-espresso-900 dark:bg-espresso-900 dark:text-cream" : ""
          }`}
        >
          Delivery
        </button>
      </div>

      <Link
        href={href}
        className="block text-center rounded-md bg-clay text-cream px-6 py-3 font-medium hover:opacity-90 transition-opacity"
      >
        Ordenar ahora
      </Link>
    </div>
  );
}
