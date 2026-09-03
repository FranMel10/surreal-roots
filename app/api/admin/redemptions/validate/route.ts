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
type RewardEmbed = { title: string; points_cost: number };

type ValidationDetail = {
  kind: "benefit" | "reward" | "fair_coffee" | "birthday" | "roulette_coffee" | "roulette_discount";
  customerName: string | null;
  itemTitle: string;
  extra: string;
};

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Falta el código" }, { status: 400 });
  }

  const code = normalizeRedemptionCode(parsed.data.code);
  const supabase = createServiceClient();

  const { data: welcomeCode } = await supabase
    .from("welcome_codes")
    .select("id, redeemed_at, kind, customers (name)")
    .eq("code", code)
    .maybeSingle();

  if (welcomeCode) {
    const customer = embeddedOne<CustomerEmbed>(welcomeCode.customers);
    const detail: ValidationDetail = {
      kind: "fair_coffee",
      customerName: customer?.name ?? null,
      itemTitle: "Café gratis feria",
      extra: "un uso",
    };

    if (welcomeCode.redeemed_at) {
      const usedAt = new Date(welcomeCode.redeemed_at).toLocaleString("es-SV", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      });
      return NextResponse.json({ error: `Este código ya se usó el ${usedAt}` }, { status: 409 });
    }

    const { data: updated, error } = await supabase
      .from("welcome_codes")
      .update({ redeemed_at: new Date().toISOString(), redeemed_note: parsed.data.note || null })
      .eq("id", welcomeCode.id)
      .is("redeemed_at", null)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error(`No se pudo validar el café de feria ${code}:`, error);
      return NextResponse.json({ error: "No se pudo validar el código" }, { status: 500 });
    }
    if (!updated) {
      return NextResponse.json({ error: "Este código se acaba de usar en otra caja" }, { status: 409 });
    }

    return NextResponse.json({ message: "Código válido — café de feria entregado", detail });
  }

  const { data: birthdayCode } = await supabase
    .from("birthday_codes")
    .select("id, redeemed_at, expires_at, year, customers (name)")
    .eq("code", code)
    .maybeSingle();

  if (birthdayCode) {
    const customer = embeddedOne<CustomerEmbed>(birthdayCode.customers);
    const detail: ValidationDetail = {
      kind: "birthday",
      customerName: customer?.name ?? null,
      itemTitle: "Cupón de cumpleaños",
      extra: `año ${birthdayCode.year}`,
    };

    if (birthdayCode.redeemed_at) {
      const usedAt = new Date(birthdayCode.redeemed_at).toLocaleString("es-SV", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      });
      return NextResponse.json({ error: `Este código ya se usó el ${usedAt}` }, { status: 409 });
    }

    if (new Date(birthdayCode.expires_at) <= new Date()) {
      return NextResponse.json({ error: "Este cupón de cumple ya venció" }, { status: 409 });
    }

    const { data: updated, error } = await supabase
      .from("birthday_codes")
      .update({ redeemed_at: new Date().toISOString(), redeemed_note: parsed.data.note || null })
      .eq("id", birthdayCode.id)
      .is("redeemed_at", null)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error(`No se pudo validar el cumple ${code}:`, error);
      return NextResponse.json({ error: "No se pudo validar el código" }, { status: 500 });
    }
    if (!updated) {
      return NextResponse.json({ error: "Este código se acaba de usar en otra caja" }, { status: 409 });
    }

    return NextResponse.json({ message: "Código válido — cumple entregado", detail });
  }

  const { data: roulettePrize } = await supabase
    .from("roulette_prize_codes")
    .select("id, redeemed_at, kind, customers (name)")
    .eq("code", code)
    .maybeSingle();

  if (roulettePrize) {
    const customer = embeddedOne<CustomerEmbed>(roulettePrize.customers);
    const isCoffee = roulettePrize.kind === "coffee";
    const detail: ValidationDetail = {
      kind: isCoffee ? "roulette_coffee" : "roulette_discount",
      customerName: customer?.name ?? null,
      itemTitle: isCoffee ? "Café de la ruleta" : "Descuento de la ruleta",
      extra: "premio gordo, un uso",
    };

    if (roulettePrize.redeemed_at) {
      const usedAt = new Date(roulettePrize.redeemed_at).toLocaleString("es-SV", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      });
      return NextResponse.json({ error: `Este código ya se usó el ${usedAt}` }, { status: 409 });
    }

    const { data: updated, error } = await supabase
      .from("roulette_prize_codes")
      .update({ redeemed_at: new Date().toISOString(), redeemed_note: parsed.data.note || null })
      .eq("id", roulettePrize.id)
      .is("redeemed_at", null)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error(`No se pudo validar el premio de ruleta ${code}:`, error);
      return NextResponse.json({ error: "No se pudo validar el código" }, { status: 500 });
    }
    if (!updated) {
      return NextResponse.json({ error: "Este código se acaba de usar en otra caja" }, { status: 409 });
    }

    return NextResponse.json({
      message: isCoffee ? "Código válido — café de ruleta entregado" : "Código válido — descuento de ruleta aplicado",
      detail,
    });
  }

  // Se prueba primero como beneficio de aliado; si no existe, como canje de
  // recompensa. Los códigos comparten el mismo formato SR-XXXXX y salen del
  // mismo generador, así que no hay forma de distinguir el tipo por el
  // código en sí -- solo buscando en qué tabla vive.
  const { data: benefitRedemption } = await supabase
    .from("benefit_redemptions")
    .select(
      "id, expires_at, redeemed_at, customers (name), allied_benefits (title, allied_businesses (name))"
    )
    .eq("code", code)
    .maybeSingle();

  if (benefitRedemption) {
    const benefit = embeddedOne<BenefitEmbed>(benefitRedemption.allied_benefits);
    const customer = embeddedOne<CustomerEmbed>(benefitRedemption.customers);
    const business = benefit ? embeddedOne<BusinessEmbed>(benefit.allied_businesses) : null;

    const detail: ValidationDetail = {
      kind: "benefit",
      customerName: customer?.name ?? null,
      itemTitle: benefit?.title ?? "beneficio",
      extra: business?.name ?? "aliado",
    };

    if (benefitRedemption.redeemed_at) {
      const usedAt = new Date(benefitRedemption.redeemed_at).toLocaleString("es-SV", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      });
      return NextResponse.json({ error: `Este código ya se usó el ${usedAt}` }, { status: 409 });
    }

    if (new Date(benefitRedemption.expires_at) <= new Date()) {
      return NextResponse.json({ error: "Este código está vencido, el cliente puede reclamar otro" }, { status: 409 });
    }

    const { data: updated, error } = await supabase
      .from("benefit_redemptions")
      .update({ redeemed_at: new Date().toISOString(), redeemed_note: parsed.data.note || null })
      .eq("id", benefitRedemption.id)
      .is("redeemed_at", null)
      .select("id")
      .maybeSingle();

    if (error) {
      console.error(`No se pudo validar el beneficio ${code}:`, error);
      return NextResponse.json({ error: "No se pudo validar el código" }, { status: 500 });
    }
    if (!updated) {
      return NextResponse.json({ error: "Este código se acaba de usar en otra caja" }, { status: 409 });
    }

    return NextResponse.json({ message: "Código válido — beneficio aplicado", detail });
  }

  // No era un beneficio de aliado: se busca como canje de recompensa. Estos
  // códigos no vencen (redeem_reward no guarda expires_at), así que no hay
  // chequeo de vigencia -- solo si ya se usó.
  const { data: rewardRedemption } = await supabase
    .from("reward_redemptions")
    .select("id, redeemed_at, points_spent, customers (name), rewards (title, points_cost)")
    .eq("code", code)
    .maybeSingle();

  if (!rewardRedemption) {
    return NextResponse.json({ error: `El código ${code} no existe` }, { status: 404 });
  }

  const reward = embeddedOne<RewardEmbed>(rewardRedemption.rewards);
  const customer = embeddedOne<CustomerEmbed>(rewardRedemption.customers);

  const detail: ValidationDetail = {
    kind: "reward",
    customerName: customer?.name ?? null,
    itemTitle: reward?.title ?? "recompensa",
    extra: `${rewardRedemption.points_spent} puntos`,
  };

  if (rewardRedemption.redeemed_at) {
    const usedAt = new Date(rewardRedemption.redeemed_at).toLocaleString("es-SV", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
    return NextResponse.json({ error: `Este código ya se usó el ${usedAt}` }, { status: 409 });
  }

  const { data: updated, error } = await supabase
    .from("reward_redemptions")
    .update({ redeemed_at: new Date().toISOString(), redeemed_note: parsed.data.note || null })
    .eq("id", rewardRedemption.id)
    .is("redeemed_at", null)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error(`No se pudo validar la recompensa ${code}:`, error);
    return NextResponse.json({ error: "No se pudo validar el código" }, { status: 500 });
  }
  if (!updated) {
    return NextResponse.json({ error: "Este código se acaba de usar en otra caja" }, { status: 409 });
  }

  return NextResponse.json({ message: "Código válido — recompensa entregada", detail });
}