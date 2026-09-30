"use client";

import Link from "next/link";

export function WalletCard({
  balance,
  totalEarned,
  heldCashback = 0,
}: {
  balance: number;
  totalEarned: number;
  heldCashback?: number;
}) {
  const visible = balance + heldCashback;

  return (
    <div className="sr-card p-4 h-full flex flex-col">
      <p className="text-xs text-cream/70 mb-3 flex items-center gap-1.5">
        <span className="text-[var(--gold)]">$</span> Billetera Surreal
      </p>
      <p className="text-[11px] text-cream/45 mb-1">1% de cashback</p>
      <p className="font-display text-[28px] text-cream leading-none mb-2">${visible.toFixed(2)}</p>
      <p className="text-[11px] text-cream/45 mb-4 leading-snug">
        En cada compra te devolvemos el 1% a la billetera. Lo usás en la próxima.
      </p>

      {heldCashback > 0 ? (
        <p className="mt-auto text-xs text-cream/55">
          ${heldCashback.toFixed(2)} está en un pedido que no pagaste.{" "}
          <Link href="/portal/pedidos" className="text-[var(--gold)]">
            Cancelalo o pagalo →
          </Link>
        </p>
      ) : balance > 0 ? (
        <Link
          href="/menu"
          className="sr-press mt-auto inline-flex items-center text-sm text-cream/90"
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
