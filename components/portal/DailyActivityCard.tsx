export function DailyActivityCard({
  title,
  subtitle,
  ctaLabel,
}: {
  title: string;
  subtitle?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 text-center">
      <p className="font-medium mb-1">{title}</p>
      {subtitle && <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-4">{subtitle}</p>}
      {ctaLabel && (
        <span className="inline-block rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-2 text-sm font-medium">
          {ctaLabel}
        </span>
      )}
    </div>
  );
}
