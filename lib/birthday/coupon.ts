import { generateRedemptionCode } from "@/lib/allied/codes";
import { isBirthdayToday, svDateParts } from "@/lib/svDate";
import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

const TTL_DAYS = 7;

export type BirthdayCoupon = {
  code: string;
  year: number;
  redeemedAt: string | null;
  expiresAt: string;
  expired: boolean;
};

function toCoupon(row: {
  code: string;
  year: number;
  redeemed_at: string | null;
  expires_at: string;
}): BirthdayCoupon {
  return {
    code: row.code,
    year: row.year,
    redeemedAt: row.redeemed_at,
    expiresAt: row.expires_at,
    expired: !row.redeemed_at && new Date(row.expires_at) <= new Date(),
  };
}

export async function getBirthdayCoupon(
  supabase: ServiceClient,
  customerId: string,
  year?: number
): Promise<BirthdayCoupon | null> {
  const y = year ?? svDateParts().year;
  const { data, error } = await supabase
    .from("birthday_codes")
    .select("code, year, redeemed_at, expires_at")
    .eq("customer_id", customerId)
    .eq("year", y)
    .maybeSingle();

  if (error) {
    if (error.code !== "PGRST205") {
      console.error("No se pudo leer el cupón de cumple:", error);
    }
    return null;
  }
  if (!data) return null;
  return toCoupon(data);
}

export async function ensureBirthdayCoupon(
  supabase: ServiceClient,
  customerId: string
): Promise<BirthdayCoupon | null> {
  const year = svDateParts().year;
  const existing = await getBirthdayCoupon(supabase, customerId, year);
  if (existing) return existing;

  const { data: customer } = await supabase
    .from("customers")
    .select("birthday")
    .eq("id", customerId)
    .maybeSingle();

  if (!customer?.birthday || !isBirthdayToday(customer.birthday)) {
    return null;
  }

  const expiresAt = new Date(Date.now() + TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRedemptionCode();
    const { data, error } = await supabase
      .from("birthday_codes")
      .insert({
        customer_id: customerId,
        year,
        code,
        expires_at: expiresAt,
      })
      .select("code, year, redeemed_at, expires_at")
      .maybeSingle();

    if (!error && data) return toCoupon(data);

    if (error?.code === "23505") {
      const raced = await getBirthdayCoupon(supabase, customerId, year);
      if (raced) return raced;
      continue;
    }

    console.error("No se pudo emitir el cupón de cumple:", error);
    return null;
  }

  return null;
}
