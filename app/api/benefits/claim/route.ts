import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { isBenefitCurrentlyValid } from "@/lib/allied/benefits";
import { generateRedemptionCode, redemptionExpiresAt } from "@/lib/allied/codes";
import { isRateLimited } from "@/lib/security/rateLimit";

const bodySchema = z.object({
  benefitId: z.string().uuid(),
});

// Reintentos por si el código generado ya existe. Con 32^5 combinaciones el
// choque es improbable, pero el insert fallaría con 23505 y el cliente
// vería un error inexplicable.
const MAX_CODE_ATTEMPTS = 3;
const UNIQUE_VIOLATION = "23505";

export async function POST(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json(
      { error: "Entrá con tu correo para reclamar beneficios" },
      { status: 401 }
    );
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Beneficio inválido" }, { status: 400 });
  }

  const supabase = createServiceClient();
  if (await isRateLimited(supabase, `benefit:${customerId}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Demasiados reclamos seguidos. Esperá un momento." }, { status: 429 });
  }

  // Se revalida server-side todo lo que la ficha ya filtró: nunca confiamos
  // en que el POST venga de esa página.
  const { data: benefit } = await supabase
    .from("allied_benefits")
    .select("id, business_id, is_active, starts_on, ends_on, allied_businesses (id, is_active, referral_code)")
    .eq("id", parsed.data.benefitId)
    .maybeSingle();

  const business = benefit?.allied_businesses as
    | { id: string; is_active: boolean; referral_code: string | null }
    | undefined;

  if (!benefit || !business?.is_active || !isBenefitCurrentlyValid(benefit)) {
    return NextResponse.json({ error: "Este beneficio ya no está disponible" }, { status: 409 });
  }

  // Idempotente: si ya tiene un código vivo para este beneficio, se devuelve
  // el mismo en vez de llenar la tabla de códigos sin usar cada vez que la
  // persona vuelve a tocar el botón.
  const { data: existing } = await supabase
    .from("benefit_redemptions")
    .select("code, expires_at")
    .eq("customer_id", customerId)
    .eq("benefit_id", benefit.id)
    .is("redeemed_at", null)
    .gt("expires_at", new Date().toISOString())
    .order("issued_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    return NextResponse.json({ code: existing.code, expiresAt: existing.expires_at, reused: true });
  }

  const expiresAt = redemptionExpiresAt();

  for (let attempt = 1; attempt <= MAX_CODE_ATTEMPTS; attempt++) {
    const code = generateRedemptionCode();

    const { data: redemption, error } = await supabase
      .from("benefit_redemptions")
      .insert({
        benefit_id: benefit.id,
        customer_id: customerId,
        code,
        expires_at: expiresAt,
      })
      .select("code, expires_at")
      .single();

    if (error) {
      if (error.code === UNIQUE_VIOLATION && attempt < MAX_CODE_ATTEMPTS) continue;

      console.error("No se pudo emitir el código de beneficio:", error);
      return NextResponse.json({ error: "No se pudo generar tu código, intentá de nuevo" }, { status: 500 });
    }

    // Referido Surreal Roots → aliado. Se registra acá porque reclamar es la
    // señal más concreta de que le mandamos un cliente. Si falla, el código
    // ya emitido sigue siendo válido: no hacemos rollback por el tracking.
    const { error: referralError } = await supabase.from("referrals").insert({
      direction: "sr_to_ally",
      business_id: business.id,
      customer_id: customerId,
      referral_code: business.referral_code,
      source: "benefit_claim",
    });

    if (referralError) {
      console.error(`No se pudo registrar el referido al aliado ${business.id}:`, referralError);
    }

    return NextResponse.json({ code: redemption.code, expiresAt: redemption.expires_at, reused: false });
  }

  return NextResponse.json({ error: "No se pudo generar tu código, intentá de nuevo" }, { status: 500 });
}
