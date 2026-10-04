import { redirect } from "next/navigation";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { getRouletteView } from "@/lib/roulette/spin";
import { RouletteWheel } from "@/components/portal/RouletteWheel";

export default async function PortalRuletaPage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) redirect("/sign-in?redirect_url=/portal/ruleta");

  const supabase = createServiceClient();
  const view = await getRouletteView(supabase, customerId);

  return (
    <div className="px-5 max-w-lg mx-auto grid gap-6">
      <div>
        <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--gold)] mb-2">Ruleta Surreal</p>
        <h1 className="font-display text-3xl text-cream mb-2">Girá. Descubrí. Cuestioná.</h1>
        <p className="text-sm text-cream/55">
          Un giro cada 24 horas. No ves el dato antes: girás, te toca una categoría y recién ahí se abre la
          historia.
        </p>
      </div>
      <RouletteWheel initial={view} />
    </div>
  );
}
