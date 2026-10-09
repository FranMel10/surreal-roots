import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { RewardsRedeemSection } from "@/components/portal/RewardsRedeemSection";

export default async function PortalPremiosPage() {
  const customerId = (await getCurrentCustomerId())!;
  const supabase = createServiceClient();

  const [{ data: customer }, { data: rewards }] = await Promise.all([
    supabase.from("customers").select("points_balance").eq("id", customerId).single(),
    supabase
      .from("rewards")
      .select("id, title, description, points_cost, image_url")
      .eq("is_active", true)
      .gte("points_cost", 100)
      .order("sort_order")
      .order("title"),
  ]);

  return (
    <div className="px-5 max-w-2xl mx-auto">
      <h1 className="font-display text-2xl mb-1">Recompensas</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6">
        Tenés{" "}
        <span className="font-medium text-[var(--fg)]">{customer?.points_balance ?? 0} puntos</span> para
        canjear
      </p>

      <RewardsRedeemSection
        pointsBalance={customer?.points_balance ?? 0}
        rewards={(rewards ?? []).map((r) => ({
          id: r.id,
          title: r.title,
          description: r.description ?? undefined,
          pointsCost: r.points_cost,
          imageUrl: r.image_url,
        }))}
      />
    </div>
  );
}