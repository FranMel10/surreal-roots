import Link from "next/link";
import { notFound } from "next/navigation";
import { getAlliedBusinessForAdmin, getAlliedBusinessStats } from "@/lib/allied/queries";
import { AlliedBusinessForm } from "@/components/admin/AlliedBusinessForm";
import { BenefitsEditor } from "@/components/admin/BenefitsEditor";

export const revalidate = 0;

function StatBox({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4">
      <p className="font-display text-2xl">{value}</p>
      <p className="text-sm font-medium mt-1">{label}</p>
      <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-0.5">{hint}</p>
    </div>
  );
}

export default async function AdminAliadoDetailPage({ params }: { params: { id: string } }) {
  const result = await getAlliedBusinessForAdmin(params.id);
  if (!result) notFound();

  const { business, benefits } = result;
  const stats = await getAlliedBusinessStats(business.id);

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto grid gap-10">
      <div>
        <Link
          href="/admin/aliados"
          className="text-sm text-espresso-400 dark:text-espresso-100 hover:text-clay transition-colors"
        >
          ← Todos los aliados
        </Link>
        <h2 className="font-display text-2xl mt-4">{business.name}</h2>
        <Link
          href={`/aliados/${business.slug}`}
          target="_blank"
          className="text-sm text-clay hover:underline"
        >
          Ver ficha pública /aliados/{business.slug} ↗
        </Link>
      </div>

      <section>
        <h3 className="font-display text-lg mb-3">Referidos</h3>

        <div className="grid gap-3 sm:grid-cols-2 mb-4">
          <StatBox
            label="Clientes que mandamos"
            value={stats.referralsSent}
            hint="Beneficios reclamados por clientes nuestros"
          />
          <StatBox
            label="Clientes que nos mandaron"
            value={stats.referralsReceived}
            hint="Pedidos hechos con su link de referido"
          />
          <StatBox label="Códigos emitidos" value={stats.codesIssued} hint="Reclamados en la ficha" />
          <StatBox label="Códigos usados" value={stats.codesRedeemed} hint="Validados en el local" />
        </div>

        {business.referral_code && (
          <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4">
            <p className="text-sm font-medium mb-1">Link para que el negocio nos refiera clientes</p>
            <p className="font-mono text-sm text-clay break-all select-all">
              /aliados/ref/{business.referral_code}
            </p>
            <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-2">
              Compartilo con el aliado. Quien entre por ahí y haga un pedido queda registrado como referido
              suyo.
            </p>
          </div>
        )}
      </section>

      <section>
        <h3 className="font-display text-lg mb-3">Beneficios</h3>
        <BenefitsEditor businessId={business.id} benefits={benefits} />
      </section>

      <section>
        <h3 className="font-display text-lg mb-3">Datos del negocio</h3>
        <AlliedBusinessForm business={business} />
      </section>
    </div>
  );
}
