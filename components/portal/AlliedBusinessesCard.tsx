import Link from "next/link";

export function AlliedBusinessesCard({ businessCount }: { businessCount: number }) {
  return (
    <Link href="/aliados" className="sr-card p-5 hover:border-[var(--gold)]/40 transition-colors flex items-center gap-4">
      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center shrink-0">🤝</div>

      <div className="min-w-0">
        <p className="font-medium text-cream">Comercios aliados</p>
        <p className="text-sm text-cream/50">
          {businessCount === 0
            ? "Muy pronto, negocios con beneficios para vos"
            : `${businessCount} ${businessCount === 1 ? "negocio" : "negocios"} con beneficios para vos`}
        </p>
      </div>

      <span className="ml-auto text-cream/35 shrink-0">→</span>
    </Link>
  );
}
