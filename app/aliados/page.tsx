import type { Metadata } from "next";
import { getActiveAlliedBusinesses } from "@/lib/allied/queries";
import { BusinessCard } from "@/components/allied/BusinessCard";

export const metadata: Metadata = {
  title: "Comercios aliados — Surreal Roots Coffee",
  description: "Negocios aliados de Surreal Roots y los beneficios que dan a nuestros clientes.",
};

// Sin dynamic functions, Next prerenderaría esto al hacer build y un aliado
// nuevo no aparecería hasta el siguiente deploy.
export const revalidate = 0;

export default async function AliadosPage() {
  const businesses = await getActiveAlliedBusinesses();

  return (
    <div className="px-6 py-12 max-w-3xl mx-auto">
      <p className="text-clay text-sm uppercase tracking-widest mb-3">Comercios aliados</p>
      <h1 className="font-display text-3xl sm:text-4xl leading-tight mb-4">
        Negocios que caminan con nosotros
      </h1>
      <p className="text-espresso-400 dark:text-espresso-100 mb-10 max-w-xl">
        Estos comercios dan beneficios a los clientes de Surreal Roots. Entrá a cada uno para ver qué
        ofrece y reclamar tu código.
      </p>

      {businesses.length === 0 ? (
        <div className="rounded-[22px] border border-[var(--border)] bg-[var(--card)] p-8 text-center">
          <p className="font-medium mb-1">Todavía no hay aliados publicados</p>
          <p className="text-sm text-espresso-400 dark:text-espresso-100">
            Estamos cerrando las primeras alianzas. Volvé pronto.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {businesses.map((business) => (
            <BusinessCard key={business.id} business={business} />
          ))}
        </div>
      )}
    </div>
  );
}
