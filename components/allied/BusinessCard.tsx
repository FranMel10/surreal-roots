import Link from "next/link";

type BusinessCardProps = {
  business: {
    slug: string;
    name: string;
    category: string | null;
    description: string | null;
    address: string | null;
    logo_url: string | null;
    benefitCount: number;
    headlineBenefit: string | null;
  };
};

export function BusinessCard({ business }: BusinessCardProps) {
  return (
    <Link
      href={`/aliados/${business.slug}`}
      className="rounded-[22px] border border-[var(--border)] bg-[var(--card)] p-5 hover:border-[var(--gold)] transition-colors flex flex-col gap-3"
    >
      <div className="flex items-start gap-3">
        <div className="w-12 h-12 rounded-sm bg-espresso-50 dark:bg-espresso-700 overflow-hidden shrink-0">
          {business.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={business.logo_url} alt={business.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-display text-lg text-espresso-400 dark:text-espresso-100">
              {business.name[0]?.toUpperCase()}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <p className="font-medium leading-snug">{business.name}</p>
          {business.category && (
            <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-0.5">{business.category}</p>
          )}
        </div>
      </div>

      {business.description && (
        <p className="text-sm text-espresso-400 dark:text-espresso-100 line-clamp-2">{business.description}</p>
      )}

      {business.address && (
        <p className="text-xs text-espresso-400 dark:text-espresso-100">{business.address}</p>
      )}

      {business.headlineBenefit ? (
        <p className="text-sm text-clay font-medium mt-auto">
          {business.headlineBenefit}
          {business.benefitCount > 1 && ` · +${business.benefitCount - 1} más`}
        </p>
      ) : (
        <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-auto">Sin beneficios vigentes</p>
      )}
    </Link>
  );
}
