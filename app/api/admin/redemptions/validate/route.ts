import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { normalizeRedemptionCode } from "@/lib/allied/codes";
import { embeddedOne } from "@/lib/supabase/embedded";

const bodySchema = z.object({
  code: z.string().trim().min(1),
  note: z.string().trim().optional(),
});

type BusinessEmbed = { name: string };
type BenefitEmbed = { title: string; allied_businesses: BusinessEmbed | BusinessEmbed[] | null };
type CustomerEmbed = { name: string | null };

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Falta el código" }, { status: 400 });
  }

  const code = normalizeRedemptionCode(parsed.data.code);
  const supabase = createServiceClient();

  const { data: redemption } = await supabase
    .from("benefit_redemptions")
    .select(
      "id, expires_at, redeemed_at, customers (name), allied_benefits (title, allied_businesses (name))"
    )
    .eq("code", code)
    .maybeSingle();

  if (!redemption) {
    return NextResponse.json({ error: `El código ${code} no existe` }, { status: 404 });
  }

  const benefit = embeddedOne<BenefitEmbed>(redemption.allied_benefits);
  const customer = embeddedOne<CustomerEmbed>(redemption.customers);
  const business = benefit ? embeddedOne<BusinessEmbed>(benefit.allied_businesses) : null;

  const detail = {
    customerName: customer?.name ?? null,
    benefitTitle: benefit?.title ?? "beneficio",
    businessName: business?.name ?? "aliado",
  };

  if (redemption.redeemed_at) {
    const usedAt = new Date(redemption.redeemed_at).toLocaleString("es-SV", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
    return NextResponse.json({ error: `Este código ya se usó el ${usedAt}` }, { status: 409 });
  }

  if (new Date(redemption.expires_at) <= new Date()) {
    return NextResponse.json({ error: "Este código está vencido, el cliente puede reclamar otro" }, { status: 409 });
  }

  const { data: updated, error } = await supabase
    .from("benefit_redemptions")
    .update({
      redeemed_at: new Date().toISOString(),
      redeemed_note: parsed.data.note || null,
    })
    .eq("id", redemption.id)
    .is("redeemed_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(`No se pudo validar el código ${code}:`, error);
    return NextResponse.json({ error: "No se pudo validar el código" }, { status: 500 });
  }

  if (!updated) {
    return NextResponse.json({ error: "Este código se acaba de usar en otra caja" }, { status: 409 });
  }

  return NextResponse.json({ message: "Código válido — beneficio aplicado", detail });
}