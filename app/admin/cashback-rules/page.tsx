import { createServiceClient } from "@/lib/supabase/server";
import { CashbackRuleForm } from "@/components/admin/CashbackRuleForm";

const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export default async function AdminCashbackRulesPage() {
  const supabase = createServiceClient();

  const { data: rules } = await supabase
    .from("cashback_rules")
    .select("*")
    .order("rate_percent", { ascending: false });

  return (
    <div className="px-4 py-5 sm:px-6 sm:py-8 max-w-2xl mx-auto">
      <h2 className="font-display text-2xl mb-1">Reglas de cashback</h2>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-8">
        El webhook usa la regla activa de mayor % que aplique al pedido. Esto no toca el café de feria ni el 15% de la libra.
      </p>

      <div className="grid gap-6">
        {rules?.length ? (
          rules.map((r) => (
            <div key={r.id} className="grid gap-2">
              <div className="flex justify-between items-center">
                <p className="text-sm text-espresso-400 dark:text-espresso-100">
                  {r.day_of_week != null ? `Solo ${DAYS[r.day_of_week]}` : "Todos los días"}
                </p>
                <span
                  className={`text-xs px-2 py-1 rounded-sm ${
                    r.active ? "bg-green-100 text-green-800" : "bg-espresso-50 text-espresso-400"
                  }`}
                >
                  {r.active ? "Activa" : "Inactiva"}
                </span>
              </div>
              <CashbackRuleForm
                rule={{
                  id: r.id,
                  name: r.name,
                  rate_percent: Number(r.rate_percent),
                  day_of_week: r.day_of_week,
                  start_date: r.start_date,
                  end_date: r.end_date,
                  min_purchase_amount: Number(r.min_purchase_amount ?? 0),
                  active: r.active,
                }}
              />
            </div>
          ))
        ) : (
          <p className="text-sm text-espresso-400">Todavía no tenés reglas de cashback configuradas.</p>
        )}

        <div>
          <p className="font-medium mb-2">Nueva regla</p>
          <CashbackRuleForm />
        </div>
      </div>
    </div>
  );
}
