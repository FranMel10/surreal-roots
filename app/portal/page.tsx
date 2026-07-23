import { createServiceClient } from "@/lib/supabase/server";

// TODO: envolver esta página con el middleware de Clerk (igual que en Hiperlocal)
// para que solo admin_users autenticados puedan entrar.

const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default async function PortalPage() {
  const supabase = createServiceClient();

  const { data: rules } = await supabase
    .from("cashback_rules")
    .select("*")
    .order("rate_percent", { ascending: false });

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <h1 className="font-display text-2xl mb-1">Portal Surreal</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-8">
        Configurá el % de cashback base y promociones por día o rango de fechas
      </p>

      <div className="max-w-2xl grid gap-3 mb-8">
        {rules?.length ? (
          rules.map((r) => (
            <div
              key={r.id}
              className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 flex justify-between items-center"
            >
              <div>
                <p className="font-medium">{r.name}</p>
                <p className="text-sm text-espresso-400 dark:text-espresso-100">
                  {r.rate_percent}% de cashback
                  {r.day_of_week != null ? ` · Solo ${DAYS[r.day_of_week]}` : ""}
                  {r.start_date ? ` · Desde ${r.start_date}` : ""}
                  {r.end_date ? ` hasta ${r.end_date}` : ""}
                  {r.min_purchase_amount > 0 ? ` · Compra mínima $${r.min_purchase_amount}` : ""}
                </p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-sm ${r.active ? "bg-green-100 text-green-800" : "bg-espresso-50 text-espresso-400"}`}>
                {r.active ? "Activa" : "Inactiva"}
              </span>
            </div>
          ))
        ) : (
          <p className="text-sm text-espresso-400">Todavía no tenés reglas de cashback configuradas.</p>
        )}
      </div>

      {/* TODO: formulario para crear/editar reglas (server action),
          y sección de sucursales/productos. Lo armamos en la siguiente pasada. */}
    </div>
  );
}
