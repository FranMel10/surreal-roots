import { createServiceClient } from "@/lib/supabase/server";
import { isBenefitCurrentlyValid, todayInElSalvador } from "./benefits";

// Todas las lecturas del directorio pasan por acá para que la ficha pública
// y el listado apliquen el mismo criterio de vigencia. Se usa el service
// client (server components), igual que /admin y el resto del proyecto.

const CARD_FIELDS = "id, name, slug, description, category, logo_url, address";
const DETAIL_FIELDS = `${CARD_FIELDS}, contact_phone, contact_whatsapp, instagram_url, referral_code`;

export async function getActiveAlliedBusinesses() {
  const supabase = createServiceClient();

  const { data } = await supabase
    .from("allied_businesses")
    .select(`${CARD_FIELDS}, allied_benefits (id, title, is_active, starts_on, ends_on)`)
    .eq("is_active", true)
    .order("sort_order")
    .order("name");

  const today = todayInElSalvador();

  return (data ?? []).map((business) => {
    const vigentes = (business.allied_benefits ?? []).filter((b: any) => isBenefitCurrentlyValid(b, today));
    return {
      id: business.id as string,
      name: business.name as string,
      slug: business.slug as string,
      description: business.description as string | null,
      category: business.category as string | null,
      logo_url: business.logo_url as string | null,
      address: business.address as string | null,
      benefitCount: vigentes.length,
      // La tarjeta muestra el primer beneficio vigente como gancho, para no
      // obligar a entrar a la ficha para saber si vale la pena.
      headlineBenefit: (vigentes[0]?.title as string | undefined) ?? null,
    };
  });
}

export async function getAlliedBusinessBySlug(slug: string) {
  const supabase = createServiceClient();

  const { data: business } = await supabase
    .from("allied_businesses")
    .select(DETAIL_FIELDS)
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!business) return null;

  const { data: benefits } = await supabase
    .from("allied_benefits")
    .select("id, business_id, title, description, starts_on, ends_on, is_active")
    .eq("business_id", business.id)
    .eq("is_active", true)
    .order("created_at");

  const today = todayInElSalvador();

  return {
    business,
    benefits: (benefits ?? []).filter((b) => isBenefitCurrentlyValid(b, today)),
  };
}

// Códigos que el cliente ya tiene vivos para estos beneficios. Sirve para
// que la ficha muestre el código existente en vez de emitir uno nuevo cada
// vez que la persona vuelve a abrir la página.
export async function getActiveRedemptionsByBenefit(
  customerId: string,
  benefitIds: string[]
): Promise<Record<string, { code: string; expires_at: string }>> {
  if (benefitIds.length === 0) return {};

  const supabase = createServiceClient();
  const { data } = await supabase
    .from("benefit_redemptions")
    .select("benefit_id, code, expires_at")
    .eq("customer_id", customerId)
    .in("benefit_id", benefitIds)
    .is("redeemed_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("issued_at", { ascending: false });

  const byBenefit: Record<string, { code: string; expires_at: string }> = {};
  for (const row of data ?? []) {
    if (!byBenefit[row.benefit_id]) {
      byBenefit[row.benefit_id] = { code: row.code, expires_at: row.expires_at };
    }
  }
  return byBenefit;
}

export async function getAlliedBusinessForAdmin(id: string) {
  const supabase = createServiceClient();

  const [{ data: business }, { data: benefits }] = await Promise.all([
    supabase.from("allied_businesses").select("*").eq("id", id).maybeSingle(),
    supabase.from("allied_benefits").select("*").eq("business_id", id).order("created_at"),
  ]);

  if (!business) return null;
  return { business, benefits: benefits ?? [] };
}

// Analytics mínimos del Día 6: cuatro contadores, sin series de tiempo ni
// desglose por cliente. Alcanza para confirmar que el tracking funciona.
export async function getAlliedBusinessStats(id: string) {
  const supabase = createServiceClient();

  const referrals = (direction: "sr_to_ally" | "ally_to_sr") =>
    supabase
      .from("referrals")
      .select("id", { count: "exact", head: true })
      .eq("business_id", id)
      .eq("direction", direction);

  // benefit_redemptions no guarda business_id: se llega por el beneficio,
  // con un inner join para que el filtro aplique de verdad.
  const redemptions = () =>
    supabase
      .from("benefit_redemptions")
      .select("id, allied_benefits!inner(business_id)", { count: "exact", head: true })
      .eq("allied_benefits.business_id", id);

  const [sent, received, issued, redeemed] = await Promise.all([
    referrals("sr_to_ally"),
    referrals("ally_to_sr"),
    redemptions(),
    redemptions().not("redeemed_at", "is", null),
  ]);

  return {
    referralsSent: sent.count ?? 0,
    referralsReceived: received.count ?? 0,
    codesIssued: issued.count ?? 0,
    codesRedeemed: redeemed.count ?? 0,
  };
}
