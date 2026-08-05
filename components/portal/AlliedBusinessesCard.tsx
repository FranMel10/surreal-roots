import Link from "next/link";

// Entrada al directorio público desde el portal. No usa ComingSoonOverlay:
// esta sección sí funciona, a diferencia de puntos/ruleta/premios.
export function AlliedBusinessesCard({ businessCount }: { businessCount: number }) {
  return (
    <Link
      href="/aliados"
      className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 hover:border-clay transition-colors flex items-center gap-4"
    >
      <div className="w-10 h-10 rounded-full bg-espresso-50 dark:bg-espresso-700 flex items-center justify-center shrink-0">
        🤝
      </div>

      <div className="min-w-0">
        <p className="font-medium">Comercios aliados</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          {businessCount === 0
            ? "Muy pronto, negocios con beneficios para vos"
            : `${businessCount} ${businessCount === 1 ? "negocio" : "negocios"} con beneficios para vos`}
        </p>
      </div>

      <span className="ml-auto text-espresso-400 dark:text-espresso-100 shrink-0">→</span>
    </Link>
  );
}
