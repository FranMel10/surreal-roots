"use client";

import Link from "next/link";

export function WalletCard({ balance, totalEarned }: { balance: number; totalEarned: number }) {
  return (
    <div className="sr-card p-4 h-full flex flex-col">
      <p className="text-xs text-cream/70 mb-3 flex items-center gap-1.5">
        <span className="text-[var(--gold)]">$</span> Billetera Surreal
      </p>
      <p className="text-[11px] text-cream/45 mb-1">Cashback disponible</p>
      <p className="font-display text-[28px] text-cream leading-none mb-4">${balance.toFixed(2)}</p>

      {balance > 0 ? (
        <Link
          href="/menu"
          className="mt-auto inline-flex items-center text-sm text-cream/90 hover:text-[var(--gold)]"
        >
          Canjear ahora <span className="ml-1">→</span>
        </Link>
      ) : (
        <p className="mt-auto text-xs text-cream/45">
          ${totalEarned.toFixed(2)} acumulados. Se usa en el checkout.
        </p>
      )}
    </div>
  );
}
