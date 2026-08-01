export function ProgressCard({
  title,
  subtitle,
  value,
  goal,
}: {
  title: string;
  subtitle?: string;
  value?: number;
  goal?: number;
}) {
  const hasProgress = value != null && goal != null && goal > 0;
  const percent = hasProgress ? Math.min(100, Math.round((value! / goal!) * 100)) : 0;

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5">
      <p className="font-medium mb-1">{title}</p>
      {subtitle && <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-3">{subtitle}</p>}

      {hasProgress && (
        <>
          <div className="h-2 rounded-full bg-espresso-50 dark:bg-espresso-700 overflow-hidden mb-1">
            <div className="h-full bg-clay" style={{ width: `${percent}%` }} />
          </div>
          <p className="text-xs text-espresso-400 dark:text-espresso-100">
            {value} / {goal}
          </p>
        </>
      )}
    </div>
  );
}
