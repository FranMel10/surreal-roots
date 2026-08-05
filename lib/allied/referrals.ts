import { createServiceClient } from "@/lib/supabase/server";

// Cierra la atribución aliado → Surreal Roots: /aliados/ref/[code] dejó la
// cookie sr_referral y acá se convierte en fila, ya con la orden creada. Se
// registra la conversión, no el clic — un clic que nunca compra no nos dice
// nada todavía.
//
// Devuelve true si la cookie ya no hace falta (quedó registrada o el código
// no existe), false si vale la pena reintentar en el próximo pedido.
export async function attributeAllyReferral(
  supabase: ReturnType<typeof createServiceClient>,
  params: { referralCode: string; customerId: string; orderId: string }
): Promise<boolean> {
  // Sin filtro de is_active a propósito: si el aliado se desactivó después
  // del clic, la atribución histórica igual cuenta.
  const { data: business } = await supabase
    .from("allied_businesses")
    .select("id")
    .eq("referral_code", params.referralCode)
    .maybeSingle();

  if (!business) return true;

  const { error } = await supabase.from("referrals").insert({
    direction: "ally_to_sr",
    business_id: business.id,
    customer_id: params.customerId,
    referral_code: params.referralCode,
    source: "link",
    order_id: params.orderId,
  });

  if (error) {
    console.error(`No se pudo registrar el referido del aliado ${business.id}:`, error);
    return false;
  }

  return true;
}
