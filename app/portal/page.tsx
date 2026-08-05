import { getCustomerIdFromCookies } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/server";
import { getLatestPaidOrder } from "@/lib/orders/getOrderConfirmation";
import { HeroCard } from "@/components/portal/HeroCard";
import { WalletCard } from "@/components/portal/WalletCard";
import { ProgressCard } from "@/components/portal/ProgressCard";
import { DailyActivityCard } from "@/components/portal/DailyActivityCard";
import { RewardCarousel } from "@/components/portal/RewardCarousel";
import { RecentActivityCard } from "@/components/portal/RecentActivityCard";
import { ComingSoonOverlay } from "@/components/portal/ComingSoonOverlay";
import { AlliedBusinessesCard } from "@/components/portal/AlliedBusinessesCard";

export default async function PortalHomePage() {
  const customerId = getCustomerIdFromCookies()!; // el layout ya garantiza que existe

  const supabase = createServiceClient();
  const [{ data: customer }, latestOrder, { count: alliedCount }] = await Promise.all([
    supabase.from("customers").select("cashback_balance, total_earned").eq("id", customerId).single(),
    getLatestPaidOrder(customerId),
    supabase.from("allied_businesses").select("id", { count: "exact", head: true }).eq("is_active", true),
  ]);

  return (
    <div className="px-6 grid gap-6 max-w-2xl mx-auto">
      <HeroCard />

      <WalletCard balance={customer?.cashback_balance ?? 0} totalEarned={customer?.total_earned ?? 0} />

      <AlliedBusinessesCard businessCount={alliedCount ?? 0} />

      <ComingSoonOverlay message="Programa de puntos — Aún en construcción 🚧">
        <ProgressCard title="Programa de puntos" subtitle="Próximamente" />
      </ComingSoonOverlay>

      <ComingSoonOverlay message="Ruleta diaria — Aún en construcción 🚧">
        <DailyActivityCard title="Ruleta diaria" subtitle="Girá todos los días y ganá premios" ctaLabel="Girar" />
      </ComingSoonOverlay>

      <div>
        <p className="font-medium mb-3">Recompensas</p>
        <ComingSoonOverlay message="Canje de recompensas — Aún en construcción 🚧">
          <RewardCarousel
            rewards={[
              { id: "1", title: "Premio sorpresa", description: "Muy pronto vas a poder canjear tu cashback." },
              { id: "2", title: "Premio sorpresa", description: "Muy pronto vas a poder canjear tu cashback." },
            ]}
          />
        </ComingSoonOverlay>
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
