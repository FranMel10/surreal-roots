import type { LevelProgress } from "@/lib/levels";
import { LEVELS } from "@/lib/levels";

export function LevelCard({ progress }: { progress: LevelProgress }) {
  const { current, next, lifetimePoints, pointsToNext, percent } = progress;

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5">
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-1">Tu nivel</p>
      <p className="font-display text-2xl mb-1">{current.name}</p>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-4">{current.perk}</p>

      {next ? (
        <>
          <div className="h-2 rounded-full bg-espresso-50 dark:bg-espresso-700 overflow-hidden mb-1">
            <div className="h-full bg-clay" style={{ width: `${percent}%` }} />
          </div>
          <p className="text-xs text-espresso-400 dark:text-espresso-100 mb-4">
            {lifetimePoints.toLocaleString("es-SV")} pts · te faltan {pointsToNext.toLocaleString("es-SV")} para{" "}
            {next.name}
          </p>
        </>
      ) : (
        <p className="text-xs text-espresso-400 dark:text-espresso-100 mb-4">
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
                active ? "text-[var(--fg)] font-medium" : reached ? "text-[var(--fg)]" : "text-espresso-400 dark:text-espresso-100"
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
