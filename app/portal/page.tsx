import { createServiceClient } from "@/lib/supabase/server";

// TODO: envolver esta página con el middleware de Clerk (igual que en Hiperlocal)
// para que solo admin_users autenticados puedan entrar.

export default async function PortalPage() {
  const supabase = createServiceClient();

  const { data: rules } = await supabase
    .from("loyalty_rules")
    .select("*")
    .order("orders_required");

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <h1 className="font-display text-2xl mb-1">Portal Surreal</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-8">
        Configurá cada cuántos pedidos tus clientes ganan una recompensa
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
                  Cada {r.orders_required} pedidos ·{" "}
                  {r.reward_type === "free_item"
                    ? "Producto gratis"
                    : r.reward_type === "discount_percent"
                    ? `${r.reward_value}% de descuento`
                    : `$${r.reward_value} de descuento`}
                </p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-sm ${r.is_active ? "bg-green-100 text-green-800" : "bg-espresso-50 text-espresso-400"}`}>
                {r.is_active ? "Activa" : "Inactiva"}
              </span>
            </div>
          ))
        ) : (
          <p className="text-sm text-espresso-400">Todavía no tenés reglas de loyalty configuradas.</p>
        )}
      </div>

      {/* TODO: formulario para crear/editar reglas (server action), 
          y sección de sucursales/productos. Lo armamos en la siguiente pasada. */}
    </div>
  );
}
