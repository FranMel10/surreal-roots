"use client";

import Link from "next/link";

export function WalletCard({ balance, totalEarned }: { balance: number; totalEarned: number }) {
  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5">
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-1">Tu cashback</p>
      <p className="font-display text-3xl mb-1">${balance.toFixed(2)}</p>
      <p className="text-xs text-espresso-400 dark:text-espresso-100 mb-4">
        ${totalEarned.toFixed(2)} acumulados en total
      </p>

      {balance > 0 ? (
        <Link
          href="/menu"
          className="block text-center w-full rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium hover:border-clay transition-colors"
        >
          Usar en el próximo pedido
        </Link>
      ) : (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Se acredita al pagar y se descuenta en el checkout.
        </p>
      )}
    </div>
  );
}
