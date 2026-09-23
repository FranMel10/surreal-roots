import type { LevelProgress } from "@/lib/levels";
import { LEVELS } from "@/lib/levels";

export function LevelCard({ progress }: { progress: LevelProgress }) {
  const { current, next, lifetimePoints, pointsToNext, percent } = progress;

  return (
    <div className="sr-card p-5">
      <p className="text-sm text-cream/50 mb-1">Tu nivel</p>
      <p className="font-display text-2xl text-cream mb-1">{current.name}</p>
      <p className="text-sm text-cream/55 mb-4">{current.perk}</p>

      {next ? (
        <>
          <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-1">
            <div className="h-full bg-[var(--gold)]" style={{ width: `${percent}%` }} />
          </div>
          <p className="text-xs text-cream/45 mb-4">
            {lifetimePoints.toLocaleString("es-SV")} pts · te faltan {pointsToNext.toLocaleString("es-SV")} para{" "}
            {next.name}
          </p>
        </>
      ) : (
        <p className="text-xs text-cream/45 mb-4">
          {lifetimePoints.toLocaleString("es-SV")} pts. Llegaste al tope.
        </p>
      )}

      <ol className="grid gap-2">
        {LEVELS.map((level) => {
          const reached = lifetimePoints >= level.min;
          const active = level.id === current.id;
          return (
            <li
              key={level.id}
              className={`text-sm flex justify-between gap-3 ${
                active ? "text-cream font-medium" : reached ? "text-cream/80" : "text-cream/40"
              }`}
            >
              <span>
                {level.name}
                {active ? " · ahora" : ""}
              </span>
              <span className="shrink-0 tabular-nums">{level.min === 0 ? "0" : `${level.min}+`} pts</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
