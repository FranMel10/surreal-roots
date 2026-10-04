import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { FACT_CATEGORY_LABEL, splitFactBody } from "@/lib/roulette/categories";

function FactBody({ body }: { body: string }) {
  const { text, question } = splitFactBody(body);
  return (
    <div className="grid gap-2">
      <p className="text-sm text-cream/70 whitespace-pre-line">{text}</p>
      {question ? <p className="text-sm text-cream">{question}</p> : null}
    </div>
  );
}

export default async function BibliotecaPage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) redirect("/sign-in?redirect_url=/portal/biblioteca");
  const supabase = createServiceClient();

  const [{ data: catalog }, { data: rows }] = await Promise.all([
    supabase
      .from("surreal_facts")
      .select("id, category, title, body, sort_order")
      .gte("sort_order", 100)
      .order("sort_order"),
    supabase.from("customer_discoveries").select("fact_id, discovered_at").eq("customer_id", customerId),
  ]);

  const unlocked = new Map((rows ?? []).map((r) => [r.fact_id, r.discovered_at as string]));
  const facts = catalog ?? [];

  return (
    <div className="px-5 max-w-2xl mx-auto grid gap-6">
      <div>
        <h1 className="font-display text-2xl text-cream mb-2">Biblioteca Surreal</h1>
        <p className="text-sm text-cream/55">
          Treinta datos. No están a la vista: si te salen en la ruleta, acá queda la estampita.
        </p>
      </div>

      <Link href="/portal/ruleta" className="sr-press inline-flex self-start rounded-full bg-cream text-espresso-900 px-5 py-2 text-sm font-medium">
        Girar para descubrir
      </Link>

      {facts.length === 0 ? (
        <p className="text-sm text-cream/55">Los datos se están cargando. Probá girar la ruleta mañana.</p>
      ) : (
        <div className="grid gap-3">
          {facts.map((fact) => {
            const found = unlocked.get(fact.id);
            return (
              <article
                key={fact.id}
                className={`sr-card p-4 ${found ? "" : "opacity-60"}`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-12 h-12 rounded-full border grid place-items-center shrink-0 text-lg ${
                      found
                        ? "border-[var(--gold)] bg-[var(--gold)]/15 text-[var(--gold)]"
                        : "border-white/10 text-cream/25"
                    }`}
                    aria-hidden
                  >
                    {found ? "★" : "○"}
                  </div>
                  <div className="min-w-0">
                    {found ? (
                      <>
                        <p className="text-[10px] uppercase tracking-[0.18em] text-[var(--gold)] mb-1">
                          {FACT_CATEGORY_LABEL[fact.category] ?? fact.category}
                        </p>
                        <h2 className="font-medium text-cream mb-1">{fact.title}</h2>
                        <FactBody body={fact.body} />
                      </>
                    ) : (
                      <p className="text-sm text-cream/40">Estampita bloqueada. Girá la ruleta para revelarla.</p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
