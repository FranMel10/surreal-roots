import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { getLatestPaidOrder } from "@/lib/orders/getOrderConfirmation";
import { HeroCard } from "@/components/portal/HeroCard";
import { WalletCard } from "@/components/portal/WalletCard";
import { PointsCard } from "@/components/portal/PointsCard";
import { RewardCarousel } from "@/components/portal/RewardCarousel";
import { RecentActivityCard } from "@/components/portal/RecentActivityCard";
import { AlliedBusinessesCard } from "@/components/portal/AlliedBusinessesCard";
import { CompleteProfileCard } from "@/components/portal/CompleteProfileCard";
import { BirthdayCouponCard } from "@/components/portal/BirthdayCouponCard";
import { RouletteCard } from "@/components/portal/RouletteCard";
import { LevelCard } from "@/components/portal/LevelCard";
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
    { data: nextReward },
    { data: pendingHolds },
    birthday,
    roulette,
    lifetimePoints,
  ] = await Promise.all([
    supabase
      .from("customers")
      .select("name, cashback_balance, total_earned, points_balance")
      .eq("id", customerId)
      .single(),
    getLatestPaidOrder(customerId),
    supabase.from("allied_businesses").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase
      .from("rewards")
      .select("id, title, description, points_cost")
      .eq("is_active", true)
      .gte("points_cost", 100)
      .order("sort_order")
      .order("title")
      .limit(6),
    supabase
      .from("rewards")
      .select("title, points_cost")
      .eq("is_active", true)
      .gte("points_cost", 100)
      .order("points_cost")
      .limit(1)
      .maybeSingle(),
    supabase
      .from("orders")
      .select("cashback_applied")
      .eq("customer_id", customerId)
      .eq("status", "pending_payment"),
    ensureBirthdayCoupon(supabase, customerId),
    getRouletteView(supabase, customerId),
    loadLifetimePoints(supabase, customerId),
  ]);
  const heldCashback = (pendingHolds ?? []).reduce(
    (sum, row) => sum + Number(row.cashback_applied ?? 0),
    0
  );
  const level = resolveLevel(lifetimePoints);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Buenos días" : hour < 19 ? "Buenas tardes" : "Buenas noches";
  const name = customer?.name?.trim().split(/\s+/)[0] ?? null;

  return (
    <div className="px-5 grid gap-4 max-w-2xl mx-auto">
      <div>
        <p className="font-display text-[26px] text-cream leading-tight">
          <span className="mr-1.5" aria-hidden>
            ☕
          </span>
          {greeting}
          {name ? `, ${name}` : ""}
        </p>
        <p className="text-sm text-cream/50 mt-1 mb-1">¿Qué vas a ordenar hoy?</p>
      </div>

      <HeroCard />

      {!name ? <CompleteProfileCard /> : null}

      {birthday && !birthday.redeemedAt && !birthday.expired ? (
        <BirthdayCouponCard code={birthday.code} redeemedAt={birthday.redeemedAt} />
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <WalletCard
          balance={customer?.cashback_balance ?? 0}
          totalEarned={customer?.total_earned ?? 0}
          heldCashback={heldCashback}
        />
        <PointsCard
          balance={customer?.points_balance ?? 0}
          nextReward={
            nextReward
              ? { title: nextReward.title, pointsCost: nextReward.points_cost }
              : null
          }
        />
      </div>

      <RouletteCard initial={roulette} />

      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-cream">Canjeá tus puntos</p>
          <a href="/portal/premios" className="sr-press text-xs text-cream/50">
            Ver todos
          </a>
        </div>

        {(previewRewards ?? []).length === 0 ? (
          <p className="text-sm text-cream/50">Muy pronto vas a poder canjear tus puntos.</p>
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
        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm text-cream">Último pedido</p>
            <a href="/portal/pedidos" className="sr-press text-xs text-cream/50">
              Ver historial
            </a>
          </div>
          <RecentActivityCard
            dateLabel={new Date(latestOrder.order.created_at).toLocaleString("es-SV", {
              day: "numeric",
              month: "long",
              hour: "numeric",
              minute: "2-digit",
            })}
            items={latestOrder.items.map((i) => ({ quantity: i.quantity, productName: i.productName }))}
            total={latestOrder.order.total}
            status={latestOrder.order.status}
          />
        </div>
      )}

      <LevelCard progress={level} />

      <AlliedBusinessesCard businessCount={alliedCount ?? 0} />

      <Link
        href="/portal/biblioteca"
        className="sr-lift sr-card p-5 flex items-center gap-4"
      >
        <div>
          <p className="font-medium text-cream mb-1">Biblioteca Surreal</p>
          <p className="text-sm text-cream/50">
            Premios de conocimiento: datos de new era, psicología, arte, surrealismo y religiones. Si te
            salen en la ruleta, acá queda la estampita.
          </p>
        </div>
        <span className="ml-auto text-cream/35 shrink-0">→</span>
      </Link>
    </div>
  );
}
