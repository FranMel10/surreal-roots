import Link from "next/link";

export function PointsCard({ balance }: { balance: number }) {
  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5">
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-1">Tus puntos</p>
      <p className="font-display text-3xl mb-1">{balance.toLocaleString("es-SV")}</p>
      <p className="text-xs text-espresso-400 dark:text-espresso-100 mb-4">
        Canjealos por recompensas
      </p>

      <Link
        href="/portal/premios"
        className="block w-full text-center rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium hover:border-clay transition-colors"
      >
        Ver recompensas
      </Link>
    </div>
  );
}