"use client";

export function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] px-6 py-16 flex flex-col items-center text-center">
      <h1 className="font-display text-2xl mb-3">Algo se trabó</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6 max-w-sm">
        Recargá la página. Si sigue así, el menú igual se puede ver sin cuenta.
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-5 py-2 text-sm font-medium"
        >
          Reintentar
        </button>
        <a href="/menu" className="rounded-md border border-[var(--border)] px-5 py-2 text-sm font-medium">
          Ver menú
        </a>
      </div>
    </div>
  );
}
