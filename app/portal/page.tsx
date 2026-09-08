import { redirect } from "next/navigation";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { getLatestPaidOrder } from "@/lib/orders/getOrderConfirmation";
import { HeroCard } from "@/components/portal/HeroCard";
import { WalletCard } from "@/components/portal/WalletCard";
import { PointsCard } from "@/components/portal/PointsCard";
import { RewardCarousel } from "@/components/portal/RewardCarousel";
import { RecentActivityCard } from "@/components/portal/RecentActivityCard";
import { AlliedBusinessesCard } from "@/components/portal/AlliedBusinessesCard";
import { WelcomeCoffeeCard } from "@/components/portal/WelcomeCoffeeCard";
import { CompleteProfileCard } from "@/components/portal/CompleteProfileCard";
import { BirthdayCouponCard } from "@/components/portal/BirthdayCouponCard";
import { RouletteCard } from "@/components/portal/RouletteCard";
import { LevelCard } from "@/components/portal/LevelCard";
import { getWelcomeCoffee } from "@/lib/welcome/fairCoffee";
import { ensureBirthdayCoupon } from "@/lib/birthday/coupon";
import { getRouletteView } from "@/lib/roulette/spin";
import { loadLifetimePoints, resolveLevel } from "@/lib/levels";

export default async function PortalHomePage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) redirect("/sign-in?redirect_url=/portal");

  const supabase = createServiceClient();
  const [
    { data: customer },
    latestOrder,
    { count: alliedCount },
    { data: previewRewards },
    welcome,
    birthday,
    roulette,
    lifetimePoints,
  ] = await Promise.all([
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
    getWelcomeCoffee(supabase, customerId),
    ensureBirthdayCoupon(supabase, customerId),
    getRouletteView(supabase, customerId),
    loadLifetimePoints(supabase, customerId),
  ]);
  const level = resolveLevel(lifetimePoints);

  return (
    <div className="px-6 grid gap-6 max-w-2xl mx-auto">
      <HeroCard />

      {welcome && !welcome.redeemedAt ? (
        <WelcomeCoffeeCard code={welcome.code} redeemedAt={welcome.redeemedAt} />
      ) : !welcome ? (
        <CompleteProfileCard />
      ) : null}

      {birthday && !birthday.redeemedAt && !birthday.expired ? (
        <BirthdayCouponCard code={birthday.code} redeemedAt={birthday.redeemedAt} />
      ) : null}

      <WalletCard balance={customer?.cashback_balance ?? 0} totalEarned={customer?.total_earned ?? 0} />

      <PointsCard balance={customer?.points_balance ?? 0} />

      <LevelCard progress={level} />

      <AlliedBusinessesCard businessCount={alliedCount ?? 0} />

      <RouletteCard initial={roulette} />

      <p className="text-sm">
        <a href="/portal/biblioteca" className="text-clay">
          Biblioteca Surreal
        </a>
      </p>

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