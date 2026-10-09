import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { RewardForm } from "@/components/admin/RewardForm";

export default async function EditarRecompensaPage({ params }: { params: { id: string } }) {
  const supabase = createServiceClient();

  const { data: reward } = await supabase
    .from("rewards")
    .select("id, title, description, points_cost, sort_order, is_active, image_url, promo_image_url, promo_url, promo_label")
    .eq("id", params.id)
    .maybeSingle();

  if (!reward) notFound();

  return (
    <div className="px-6 py-8 max-w-lg mx-auto">
      <h2 className="font-display text-2xl mb-6">Editar recompensa</h2>
      <RewardForm reward={reward} />
    </div>
  );
}