// Construido para el design system pero sin uso todavía: un carousel de
// promos vacío se ve más "roto" que ausente. Se activa en app/portal/page.tsx
// cuando haya contenido real para mostrar acá.
export type Promo = { id: string; title: string; imageUrl?: string | null };

export function PromoCarousel({ promos }: { promos: Promo[] }) {
  if (promos.length === 0) return null;

  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {promos.map((promo) => (
        <div
          key={promo.id}
          className="shrink-0 w-64 h-28 rounded-md bg-espresso-50 dark:bg-espresso-700 overflow-hidden relative"
        >
          {promo.imageUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={promo.imageUrl} alt={promo.title} className="w-full h-full object-cover" />
          )}
          <span className="absolute bottom-2 left-2 text-sm font-medium bg-[var(--bg)]/90 px-2 py-1 rounded-sm">
            {promo.title}
          </span>
        </div>
      ))}
    </div>
  );
}
