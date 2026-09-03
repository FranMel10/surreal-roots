import { redirect } from "next/navigation";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";

const CATEGORY_LABEL: Record<string, string> = {
  cafe: "Café",
  arte: "Arte",
  psicologia: "Psicología",
  musica: "Música",
  historia: "Historia",
  cine: "Cine",
};

const CATEGORIES = ["cafe", "arte", "psicologia", "musica", "historia", "cine"] as const;

export default async function BibliotecaPage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) redirect("/sign-in?redirect_url=/portal/biblioteca");
  const supabase = createServiceClient();

  const { data: rows } = await supabase
    .from("customer_discoveries")
    .select("discovered_at, surreal_facts (id, category, title, body, sort_order)")
    .eq("customer_id", customerId)
    .order("discovered_at", { ascending: false });

  const facts = (rows ?? [])
    .map((row) => {
      const fact = Array.isArray(row.surreal_facts) ? row.surreal_facts[0] : row.surreal_facts;
      if (!fact) return null;
      return { ...fact, discoveredAt: row.discovered_at as string };
    })
    .filter((f): f is NonNullable<typeof f> => Boolean(f));

  return (
    <div className="px-6 max-w-2xl mx-auto grid gap-6">
      <div>
        <h1 className="font-display text-2xl mb-2">Biblioteca Surreal</h1>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Lo que el universo te fue mostrando en la ruleta. Café, arte, psicología, música, historia y cine.
        </p>
      </div>

      {facts.length === 0 ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Todavía no hay datos. Girá la ruleta: a veces no hay puntos, hay una historia.
        </p>
      ) : (
        CATEGORIES.map((cat) => {
          const items = facts.filter((f) => f.category === cat);
          if (items.length === 0) return null;
          return (
            <section key={cat} className="grid gap-3">
              <h2 className="font-medium">{CATEGORY_LABEL[cat]}</h2>
              {items.map((item) => (
                <div key={item.id} className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4">
                  <p className="font-medium mb-1">{item.title}</p>
                  <p className="text-sm text-espresso-400 dark:text-espresso-100">{item.body}</p>
                </div>
              ))}
            </section>
          );
        })
      )}
    </div>
  );
}
