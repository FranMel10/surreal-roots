import { cookies } from "next/headers";
import { auth, currentUser } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";

function signupConsent(): { marketing: boolean } | null {
  const raw = cookies().get("sr_signup_consent")?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as { terms?: boolean; marketing?: boolean };
    if (parsed.terms !== true) return null;
    return { marketing: parsed.marketing === true };
  } catch {
    return null;
  }
}

function consentFields(marketing: boolean) {
  const now = new Date().toISOString();
  return {
    terms_accepted_at: now,
    ...(marketing ? { marketing_opt_in: true, marketing_opt_in_at: now } : {}),
  };
}

export async function getCurrentCustomerId(): Promise<string | null> {
  let userId: string | null = null;
  try {
    userId = auth().userId ?? null;
  } catch {
    return null;
  }
  if (!userId) return null;

  const supabase = createServiceClient();

  const { data: existing } = await supabase
    .from("customers")
    .select("id")
    .eq("clerk_user_id", userId)
    .maybeSingle();

  if (existing) {
    const consent = signupConsent();
    if (consent) {
      await supabase
        .from("customers")
        .update(consentFields(consent.marketing))
        .eq("id", existing.id)
        .is("terms_accepted_at", null);
    }
    return existing.id;
  }

  let user;
  try {
    user = await currentUser();
  } catch {
    return null;
  }
  const email =
    user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses[0]?.emailAddress ?? null;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || null;

  const consent = signupConsent();

  if (email) {
    const { data: byEmail } = await supabase.from("customers").select("id").eq("email", email).maybeSingle();
    if (byEmail) {
      await supabase
        .from("customers")
        .update({
          clerk_user_id: userId,
          email,
          ...(name ? { name } : {}),
          ...(consent ? consentFields(consent.marketing) : {}),
        })
        .eq("id", byEmail.id);
      return byEmail.id;
    }
  }

  const { data: created, error } = await supabase
    .from("customers")
    .insert({
      clerk_user_id: userId,
      email,
      name,
      phone_number: null,
      ...(consent ? consentFields(consent.marketing) : {}),
    })
    .select("id")
    .single();

  if (error || !created) {
    const { data: raced } = await supabase
      .from("customers")
      .select("id")
      .eq("clerk_user_id", userId)
      .maybeSingle();
    if (raced) return raced.id;
    console.error("No se pudo crear el cliente desde Clerk:", error);
    return null;
  }

  return created.id;
}
