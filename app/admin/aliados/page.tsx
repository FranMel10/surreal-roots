import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";

export const revalidate = 0;

export default async function AdminAliadosPage() {
  const supabase = createServiceClient();

  const { data: businesses } = await supabase
    .from("allied_businesses")
    .select("id, name, slug, category, logo_url, referral_code, is_active, sort_order, allied_benefits (id, is_active)")
    .order("sort_order")
    .order("name");

  return (
    <div className="px-4 py-5 sm:px-6 sm:py-8 max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="font-display text-2xl">Comercios aliados</h2>
        <Link
          href="/admin/aliados/nuevo"
          className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Nuevo negocio
        </Link>
      </div>

      {(businesses ?? []).length === 0 ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Todavía no hay negocios aliados. Creá el primero y aparecerá en /aliados.
        </p>
      ) : (
        <div className="grid gap-3">
          {(businesses ?? []).map((business) => {
            const activeBenefits = (business.allied_benefits ?? []).filter((b: any) => b.is_active).length;

            return (
              <div
                key={business.id}
                className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-wrap items-center gap-3"
              >
                <div className="w-14 h-14 rounded-sm bg-espresso-50 dark:bg-espresso-700 overflow-hidden shrink-0">
                  {business.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={business.logo_url} alt={business.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-espresso-400 dark:text-espresso-100">
                      Sin logo
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{business.name}</p>
                  <p className="text-sm text-espresso-400 dark:text-espresso-100 truncate">
                    {business.category ?? "Sin categoría"} · {activeBenefits}{" "}
                    {activeBenefits === 1 ? "beneficio" : "beneficios"}
                  </p>
                </div>

                <div className="ml-auto flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                      business.is_active ? "bg-green-100 text-green-800" : "bg-espresso-50 text-espresso-400"
                    }`}
                  >
                    {business.is_active ? "Activo" : "Inactivo"}
                  </span>

                  <Link
                    href={`/admin/aliados/${business.id}`}
                    className="text-sm rounded-full border border-[var(--border)] px-3 py-1.5 hover:border-clay transition-colors"
                  >
                    Editar
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
