import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCurrentCustomerId } from "@/lib/customer";
import { getAlliedBusinessBySlug, getActiveRedemptionsByBenefit } from "@/lib/allied/queries";
import { BenefitList } from "@/components/allied/BenefitList";

export const revalidate = 0;

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const result = await getAlliedBusinessBySlug(params.slug);
  if (!result) return { title: "Comercio aliado — Surreal Roots Coffee" };

  return {
    title: `${result.business.name} — Aliado de Surreal Roots`,
    description: result.business.description ?? undefined,
  };
}

export default async function AliadoDetailPage({ params }: { params: { slug: string } }) {
  const result = await getAlliedBusinessBySlug(params.slug);
  if (!result) notFound();

  const { business, benefits } = result;

  // La página se ve sin sesión (el aliado comparte el link), pero reclamar
  // exige cliente identificado: el código se emite a nombre de alguien.
  const customerId = await getCurrentCustomerId();
  const initialCodes = customerId
    ? await getActiveRedemptionsByBenefit(
        customerId,
        benefits.map((b) => b.id)
      )
    : {};

  const whatsappHref = business.contact_whatsapp
    ? `https://wa.me/${business.contact_whatsapp.replace(/[^0-9]/g, "")}`
    : null;

  return (
    <div className="px-6 py-10 max-w-2xl mx-auto">
      <Link
        href="/aliados"
        className="text-sm text-espresso-400 dark:text-espresso-100 hover:text-clay transition-colors"
      >
        ← Todos los aliados
      </Link>

      <header className="flex items-start gap-4 mt-6 mb-8">
        <div className="w-20 h-20 rounded-md bg-espresso-50 dark:bg-espresso-700 overflow-hidden shrink-0">
          {business.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={business.logo_url} alt={business.name} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center font-display text-2xl text-espresso-400 dark:text-espresso-100">
              {business.name[0]?.toUpperCase()}
            </div>
          )}
        </div>

        <div className="min-w-0">
          <h1 className="font-display text-2xl sm:text-3xl leading-tight">{business.name}</h1>
          {business.category && (
            <p className="text-sm text-clay mt-1">{business.category}</p>
          )}
        </div>
      </header>

      {business.description && (
        <p className="text-espresso-400 dark:text-espresso-100 mb-8">{business.description}</p>
      )}

      {(business.address || business.contact_phone || whatsappHref || business.instagram_url) && (
        <section className="rounded-[22px] border border-[var(--border)] bg-[var(--card)] p-5 mb-8 grid gap-2 text-sm">
          {business.address && (
            <p className="text-espresso-400 dark:text-espresso-100">📍 {business.address}</p>
          )}
          {business.contact_phone && (
            <a href={`tel:${business.contact_phone}`} className="hover:text-clay transition-colors">
              📞 {business.contact_phone}
            </a>
          )}
          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-clay transition-colors"
            >
              💬 Escribir por WhatsApp
            </a>
          )}
          {business.instagram_url && (
            <a
              href={business.instagram_url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-clay transition-colors"
            >
              ◎ Instagram
            </a>
          )}
        </section>
      )}

      <h2 className="font-display text-xl mb-4">Beneficios para clientes de Surreal Roots</h2>

      <BenefitList
        benefits={benefits.map((b) => ({
          id: b.id,
          title: b.title,
          description: b.description,
          starts_on: b.starts_on,
          ends_on: b.ends_on,
        }))}
        initialCodes={initialCodes}
        isIdentified={Boolean(customerId)}
        businessName={business.name}
      />
    </div>
  );
}
