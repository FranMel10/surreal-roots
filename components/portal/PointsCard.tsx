import Link from "next/link";

export function PointsCard({
  balance,
  nextReward,
}: {
  balance: number;
  nextReward?: { title: string; pointsCost: number } | null;
}) {
  const target = nextReward?.pointsCost ?? 0;
  const remaining = target > 0 ? Math.max(0, target - balance) : 0;
  const percent = target > 0 ? Math.min(100, Math.round((balance / target) * 100)) : 0;

  return (
    <div className="sr-card p-4 h-full flex flex-col">
      <p className="text-xs text-cream/70 mb-3 flex items-center gap-1.5">
        <span className="text-[var(--gold)]">★</span> Puntos Surreal
      </p>
      <p className="font-display text-[28px] text-cream leading-none mb-1">
        {balance.toLocaleString("es-SV")} <span className="text-base font-body text-cream/55">pts</span>
      </p>

      {nextReward && target > 0 ? (
        <>
          <p className="text-[11px] text-cream/50 mb-3 leading-snug">
            {remaining > 0
              ? `Te faltan ${remaining.toLocaleString("es-SV")} para ${nextReward.title}`
              : `Ya podés canjear ${nextReward.title}`}
          </p>
          <div className="mt-auto h-1.5 rounded-full bg-white/10 overflow-hidden mb-1">
            <div className="h-full rounded-full bg-[var(--gold)]" style={{ width: `${percent}%` }} />
          </div>
          <p className="text-[10px] text-cream/40">
            {Math.min(balance, target).toLocaleString("es-SV")} / {target.toLocaleString("es-SV")}
          </p>
        </>
      ) : (
        <Link href="/portal/premios" className="sr-press mt-auto text-sm text-cream/80">
          Ver recompensas →
        </Link>
      )}
    </div>
  );
}
