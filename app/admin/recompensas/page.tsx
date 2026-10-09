import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";

export const revalidate = 0;

export default async function AdminRecompensasPage() {
  const supabase = createServiceClient();

  const { data: rewards } = await supabase
    .from("rewards")
    .select("id, title, points_cost, is_active, sort_order, image_url, promo_url")
    .order("sort_order")
    .order("title");

  return (
    <div className="px-4 py-5 sm:px-6 sm:py-8 max-w-2xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <h2 className="font-display text-2xl">Recompensas</h2>
        <Link
          href="/admin/recompensas/nuevo"
          className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
        >
          Nueva recompensa
        </Link>
      </div>

      {(rewards ?? []).length === 0 ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Todavía no hay recompensas. Creá la primera y aparecerá en el portal del cliente.
        </p>
      ) : (
        <div className="grid gap-3">
          {(rewards ?? []).map((reward) => (
            <div
              key={reward.id}
              className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-wrap items-center gap-3"
            >
              <div className="w-14 h-14 rounded-xl bg-espresso-50 dark:bg-espresso-700 overflow-hidden shrink-0">
                {reward.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={reward.image_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-lg">☕</div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{reward.title}</p>
                <p className="text-sm text-espresso-400 dark:text-espresso-100">{reward.points_cost} pts</p>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <span
                  className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${
                    reward.is_active ? "bg-green-100 text-green-800" : "bg-espresso-50 text-espresso-400"
                  }`}
                >
                  {reward.is_active ? "Activa" : "Inactiva"}
                </span>

                <Link
                  href={`/admin/recompensas/${reward.id}`}
                  className="text-sm rounded-full border border-[var(--border)] px-3 py-1.5 hover:border-clay transition-colors"
                >
                  Editar
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}