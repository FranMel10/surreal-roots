import { generateRedemptionCode } from "@/lib/allied/codes";
import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export type WelcomeCoffee = {
  code: string;
  redeemedAt: string | null;
};

export async function ensureWelcomeCoffee(
  supabase: ServiceClient,
  customerId: string
): Promise<WelcomeCoffee | null> {
  const { data: existing, error: existingError } = await supabase
    .from("welcome_codes")
    .select("code, redeemed_at")
    .eq("customer_id", customerId)
    .eq("kind", "fair_coffee")
    .maybeSingle();

  if (existingError) {
    if (existingError.code !== "PGRST205") {
      console.error("No se pudo leer el café de feria:", existingError);
    }
    return null;
  }

  if (existing) {
    return { code: existing.code, redeemedAt: existing.redeemed_at };
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRedemptionCode();
    const { data, error } = await supabase
      .from("welcome_codes")
      .insert({ customer_id: customerId, kind: "fair_coffee", code })
      .select("code, redeemed_at")
      .maybeSingle();

    if (!error && data) {
      return { code: data.code, redeemedAt: data.redeemed_at };
    }

    if (error?.code === "23505") {
      const { data: raced } = await supabase
        .from("welcome_codes")
        .select("code, redeemed_at")
        .eq("customer_id", customerId)
        .eq("kind", "fair_coffee")
        .maybeSingle();
      if (raced) {
        return { code: raced.code, redeemedAt: raced.redeemed_at };
      }
      continue;
    }

    console.error("No se pudo emitir el café de feria:", error);
    return null;
  }

  return null;
}
