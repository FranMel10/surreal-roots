import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { RewardPromoView } from "@/components/portal/RewardPromoView";

export default async function PortalPremioPage({ params }: { params: { id: string } }) {
  const customerId = (await getCurrentCustomerId())!;
  const supabase = createServiceClient();

  const [{ data: customer }, { data: reward }] = await Promise.all([
    supabase.from("customers").select("points_balance").eq("id", customerId).single(),
    supabase
      .from("rewards")
      .select("id, title, description, points_cost, image_url, promo_image_url, promo_url, promo_label")
      .eq("id", params.id)
      .eq("is_active", true)
      .maybeSingle(),
  ]);

  if (!reward || reward.points_cost < 100) notFound();

  return (
    <div className="px-5 max-w-2xl mx-auto">
      <Link href="/portal/premios" className="text-sm text-cream/50 mb-4 inline-block">
        ← Recompensas
      </Link>
      <RewardPromoView
        pointsBalance={customer?.points_balance ?? 0}
        reward={{
          id: reward.id,
          title: reward.title,
          description: reward.description ?? undefined,
          pointsCost: reward.points_cost,
          imageUrl: reward.image_url,
          promoImageUrl: reward.promo_image_url,
          promoUrl: reward.promo_url,
          promoLabel: reward.promo_label,
        }}
      />
    </div>
  );
}
