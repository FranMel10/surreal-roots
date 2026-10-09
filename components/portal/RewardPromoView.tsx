"use client";

import { useState } from "react";
import Link from "next/link";
import { isExternalPromoUrl, promoCtaLabel } from "@/lib/rewards/promo";

export type RewardPromo = {
  id: string;
  title: string;
  description?: string;
  pointsCost: number;
  imageUrl?: string | null;
  promoImageUrl?: string | null;
  promoUrl?: string | null;
  promoLabel?: string | null;
};

type RedeemedCode = { code: string; rewardTitle: string; pointsSpent: number };

export function RewardPromoView({
  reward,
  pointsBalance,
}: {
  reward: RewardPromo;
  pointsBalance: number;
}) {
  const [balance, setBalance] = useState(pointsBalance);
  const [confirming, setConfirming] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [redeemed, setRedeemed] = useState<RedeemedCode | null>(null);

  const hero = reward.promoImageUrl || reward.imageUrl;
  const canAfford = balance >= reward.pointsCost;
  const cta = reward.promoUrl
    ? { href: reward.promoUrl, label: promoCtaLabel(reward.promoUrl, reward.promoLabel) }
    : null;
  const ctaExternal = cta ? isExternalPromoUrl(cta.href) : false;

  async function handleConfirmRedeem() {
    setLoading(true);
    setError("");

    const res = await fetch("/api/rewards/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rewardId: reward.id }),
    });

    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo procesar el canje");
      return;
    }

    setBalance(data.newBalance);
    setRedeemed({ code: data.code, rewardTitle: reward.title, pointsSpent: data.pointsSpent });
    setConfirming(false);
  }

  if (redeemed) {
    return (
      <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-8 text-center grid gap-3">
        <p className="text-sm text-espresso-400 dark:text-espresso-100">{redeemed.rewardTitle}</p>
        <p className="font-display text-4xl tracking-widest">{redeemed.code}</p>
        <p className="text-xs text-espresso-400 dark:text-espresso-100">
          Mostrá este código en caja para reclamarlo · {redeemed.pointsSpent} puntos usados
        </p>
        <Link href="/portal/premios" className="mt-2 text-sm underline text-espresso-400 dark:text-espresso-100">
          Volver a recompensas
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {hero ? (
        cta ? (
          <a
            href={cta.href}
            {...(ctaExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="block rounded-2xl overflow-hidden border border-white/10"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero} alt={reward.title} className="w-full h-auto object-cover" />
          </a>
        ) : (
          <div className="rounded-2xl overflow-hidden border border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero} alt={reward.title} className="w-full h-auto object-cover" />
          </div>
        )
      ) : null}

      <div>
        <h1 className="font-display text-2xl leading-tight">{reward.title}</h1>
        <p className="text-sm text-cream/50 mt-1">{reward.pointsCost.toLocaleString("es-SV")} pts</p>
        {reward.description ? (
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-3">{reward.description}</p>
        ) : null}
      </div>

      {cta ? (
        <a
          href={cta.href}
          {...(ctaExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="w-full rounded-md border border-[var(--border)] px-4 py-3 text-sm font-medium text-center hover:border-clay transition-colors"
        >
          {cta.label}
        </a>
      ) : null}

      <button
        type="button"
        onClick={() => setConfirming(true)}
        disabled={!canAfford}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-3 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40"
      >
        {canAfford ? "Canjear con puntos" : `Te faltan ${(reward.pointsCost - balance).toLocaleString("es-SV")} pts`}
      </button>

      {confirming && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-6 z-50">
          <div className="bg-[var(--card)] rounded-md p-6 max-w-sm w-full grid gap-4">
            <div>
              <p className="font-medium mb-1">¿Canjear “{reward.title}”?</p>
              <p className="text-sm text-espresso-400 dark:text-espresso-100">
                Se van a descontar {reward.pointsCost.toLocaleString("es-SV")} puntos de tu saldo.
              </p>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setConfirming(false);
                  setError("");
                }}
                className="flex-1 rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium hover:border-clay transition-colors"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRedeem}
                disabled={loading}
                className="flex-1 rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {loading ? "Canjeando..." : "Confirmar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
