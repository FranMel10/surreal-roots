import { createServiceClient } from "@/lib/supabase/server";

export const revalidate = 0;

export default async function AdminUsuariosPage() {
  const supabase = createServiceClient();

  const { data: customers } = await supabase
    .from("customers")
    .select("id, phone_number, email, name, created_at, active, cashback_balance, total_earned, points_balance")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="px-6 py-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display text-2xl">Usuarios</h2>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Últimos 100</p>
      </div>

      {(customers ?? []).length === 0 ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Todavía no hay usuarios registrados.</p>
      ) : (
        <div className="grid gap-3">
          {(customers ?? []).map((customer) => (
            <div
              key={customer.id}
              className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 flex items-center gap-4"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{customer.name || customer.email || customer.phone_number}</p>
                <p className="text-sm text-espresso-400 dark:text-espresso-100">
                  {customer.email || customer.phone_number} ·{" "}
                  {new Date(customer.created_at).toLocaleDateString("es-SV", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div className="text-right shrink-0">
                <p className="text-sm font-medium">${customer.cashback_balance.toFixed(2)}</p>
                <p className="text-xs text-espresso-400 dark:text-espresso-100">
                  {customer.points_balance} pts
                </p>
              </div>

              <span
                className={`text-xs px-2 py-1 rounded-sm shrink-0 ${
                  customer.active ? "bg-green-100 text-green-800" : "bg-espresso-50 text-espresso-400"
                }`}
              >
                {customer.active ? "Activo" : "Inactivo"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}