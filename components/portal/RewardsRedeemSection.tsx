"use client";

import { useState } from "react";
import Link from "next/link";

type Reward = {
  id: string;
  title: string;
  description?: string;
  pointsCost: number;
  imageUrl?: string | null;
};

type RedeemedCode = { code: string; rewardTitle: string; pointsSpent: number };

export function RewardsRedeemSection({
  rewards,
  pointsBalance,
}: {
  rewards: Reward[];
  pointsBalance: number;
}) {
  const [balance, setBalance] = useState(pointsBalance);
  const [confirming, setConfirming] = useState<Reward | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [redeemed, setRedeemed] = useState<RedeemedCode | null>(null);

  async function handleConfirmRedeem() {
    if (!confirming) return;
    setLoading(true);
    setError("");

    const res = await fetch("/api/rewards/redeem", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rewardId: confirming.id }),
    });

    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo procesar el canje");
      return;
    }

    setBalance(data.newBalance);
    setRedeemed({ code: data.code, rewardTitle: confirming.title, pointsSpent: data.pointsSpent });
    setConfirming(null);
  }

  // Pantalla de código: se muestra después de un canje exitoso, en vez
  // de la lista, para que sea lo único visible al llegar al local.
  if (redeemed) {
    return (
      <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-8 text-center grid gap-3">
        <p className="text-sm text-espresso-400 dark:text-espresso-100">{redeemed.rewardTitle}</p>
        <p className="font-display text-4xl tracking-widest">{redeemed.code}</p>
        <p className="text-xs text-espresso-400 dark:text-espresso-100">
          Mostrá este código en caja para reclamarlo · {redeemed.pointsSpent} puntos usados
        </p>
        <button
          onClick={() => setRedeemed(null)}
          className="mt-2 text-sm underline text-espresso-400 dark:text-espresso-100 hover:text-clay"
        >
          Volver a recompensas
        </button>
      </div>
    );
  }

  if (rewards.length === 0) {
    return (
      <p className="text-sm text-espresso-400 dark:text-espresso-100">
        Todavía no hay recompensas disponibles para canjear.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {rewards.map((reward) => {
        const canAfford = balance >= reward.pointsCost;
        return (
          <div
            key={reward.id}
            className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 flex items-center gap-4"
          >
            <Link href={`/portal/premios/${reward.id}`} className="flex items-center gap-4 flex-1 min-w-0">
              <div className="w-14 h-14 rounded-xl bg-[#2a211b] overflow-hidden shrink-0">
                {reward.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={reward.imageUrl} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg">☕</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium">{reward.title}</p>
                {reward.description && (
                  <p className="text-sm text-espresso-400 dark:text-espresso-100 line-clamp-1">
                    {reward.description}
                  </p>
                )}
              </div>
            </Link>

            <p className="text-sm font-medium shrink-0">{reward.pointsCost} pts</p>

            <button
              onClick={() => setConfirming(reward)}
              disabled={!canAfford}
              className="text-sm rounded-sm border border-[var(--border)] px-3 py-1.5 hover:border-clay transition-colors shrink-0 disabled:opacity-40 disabled:hover:border-[var(--border)]"
            >
              Canjear
            </button>
          </div>
        );
      })}

      {confirming && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center px-6 z-50">
          <div className="bg-[var(--card)] rounded-md p-6 max-w-sm w-full grid gap-4">
            <div>
              <p className="font-medium mb-1">¿Canjear "{confirming.title}"?</p>
              <p className="text-sm text-espresso-400 dark:text-espresso-100">
                Se van a descontar {confirming.pointsCost} puntos de tu saldo.
              </p>
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex gap-2">
              <button
                onClick={() => {
                  setConfirming(null);
                  setError("");
                }}
                className="flex-1 rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium hover:border-clay transition-colors"
              >
                Cancelar
              </button>
              <button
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