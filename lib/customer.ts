import { auth, currentUser } from "@clerk/nextjs/server";
import { createServiceClient } from "@/lib/supabase/server";
import { ensureWelcomeCoffee } from "@/lib/welcome/fairCoffee";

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

  if (existing) return existing.id;

  let user;
  try {
    user = await currentUser();
  } catch {
    return null;
  }
  const email =
    user?.primaryEmailAddress?.emailAddress ?? user?.emailAddresses[0]?.emailAddress ?? null;
  const name = [user?.firstName, user?.lastName].filter(Boolean).join(" ").trim() || null;

  if (email) {
    const { data: byEmail } = await supabase.from("customers").select("id").eq("email", email).maybeSingle();
    if (byEmail) {
      await supabase.from("customers").update({ clerk_user_id: userId, email, name: name }).eq("id", byEmail.id);
      await ensureWelcomeCoffee(supabase, byEmail.id);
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

  await ensureWelcomeCoffee(supabase, created.id);
  return created.id;
}
