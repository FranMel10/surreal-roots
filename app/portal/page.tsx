import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { getLatestPaidOrder } from "@/lib/orders/getOrderConfirmation";
import { HeroCard } from "@/components/portal/HeroCard";
import { WalletCard } from "@/components/portal/WalletCard";
import { PointsCard } from "@/components/portal/PointsCard";
import { DailyActivityCard } from "@/components/portal/DailyActivityCard";
import { RewardCarousel } from "@/components/portal/RewardCarousel";
import { RecentActivityCard } from "@/components/portal/RecentActivityCard";
import { ComingSoonOverlay } from "@/components/portal/ComingSoonOverlay";
import { AlliedBusinessesCard } from "@/components/portal/AlliedBusinessesCard";
import { WelcomeCoffeeCard } from "@/components/portal/WelcomeCoffeeCard";
import { ensureWelcomeCoffee } from "@/lib/welcome/fairCoffee";

export default async function PortalHomePage() {
  const customerId = (await getCurrentCustomerId())!;

  const supabase = createServiceClient();
  const [{ data: customer }, latestOrder, { count: alliedCount }, { data: previewRewards }, welcome] = await Promise.all([
    supabase
      .from("customers")
      .select("cashback_balance, total_earned, points_balance")
      .eq("id", customerId)
      .single(),
    getLatestPaidOrder(customerId),
    supabase.from("allied_businesses").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase
      .from("rewards")
      .select("id, title, description, points_cost")
      .eq("is_active", true)
      .order("sort_order")
      .order("title")
      .limit(6),
    ensureWelcomeCoffee(supabase, customerId),
  ]);

  return (
    <div className="px-6 grid gap-6 max-w-2xl mx-auto">
      <HeroCard />

      {welcome && !welcome.redeemedAt && (
        <WelcomeCoffeeCard code={welcome.code} redeemedAt={welcome.redeemedAt} />
      )}

      <WalletCard balance={customer?.cashback_balance ?? 0} totalEarned={customer?.total_earned ?? 0} />

      <PointsCard balance={customer?.points_balance ?? 0} />

      <AlliedBusinessesCard businessCount={alliedCount ?? 0} />

      <ComingSoonOverlay message="Ruleta diaria — Aún en construcción 🚧">
        <DailyActivityCard title="Ruleta diaria" subtitle="Girá todos los días y ganá premios" ctaLabel="Girar" />
      </ComingSoonOverlay>

      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="font-medium">Recompensas</p>
          <a href="/portal/premios" className="text-sm text-clay">
            Ver todas
          </a>
        </div>

        {(previewRewards ?? []).length === 0 ? (
          <p className="text-sm text-espresso-400 dark:text-espresso-100">Muy pronto vas a poder canjear tus puntos.</p>
        ) : (
          <RewardCarousel
            rewards={(previewRewards ?? []).map((r) => ({
              id: r.id,
              title: r.title,
              description: r.description ?? undefined,
              pointsCost: r.points_cost,
            }))}
          />
        )}
      </div>

      {latestOrder && (
        <RecentActivityCard
          dateLabel={new Date(latestOrder.order.created_at).toLocaleDateString("es-SV", {
            day: "numeric",
            month: "short",
          })}
          items={latestOrder.items.map((i) => ({ quantity: i.quantity, productName: i.productName }))}
          total={latestOrder.order.total}
          status={latestOrder.order.status}
        />
      )}
    </div>
  );
}