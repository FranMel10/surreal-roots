export function AdminSection({
  title,
  lede,
  points,
}: {
  title: string;
  lede: string;
  points: { title: string; text: string }[];
}) {
  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-8 max-w-3xl">
      <h2 className="font-display text-3xl sm:text-4xl leading-none">{title}</h2>
      <p className="mt-3 text-sm text-espresso-400 dark:text-espresso-100">{lede}</p>
      <div className="mt-5 grid gap-3">
        {points.map((point) => (
          <section
            key={point.title}
            className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]"
          >
            <h3 className="font-medium">{point.title}</h3>
            <p className="mt-1 text-sm text-espresso-400 dark:text-espresso-100">{point.text}</p>
          </section>
        ))}
      </div>
    </div>
  );
}
