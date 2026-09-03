import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { ensureWelcomeCoffee } from "@/lib/welcome/fairCoffee";

export async function PATCH(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const birthdayRaw = typeof body?.birthday === "string" ? body.birthday.trim() : "";

  if (!name) {
    return NextResponse.json({ error: "Ingresá tu nombre" }, { status: 400 });
  }

  let birthday: string | null = null;
  if (birthdayRaw) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthdayRaw)) {
      return NextResponse.json({ error: "La fecha de cumpleaños no es válida" }, { status: 400 });
    }
    birthday = birthdayRaw;
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("customers")
    .update({ name, birthday })
    .eq("id", customerId);

  if (error) {
    console.error("Error actualizando perfil:", error);
    return NextResponse.json({ error: "No se pudo guardar tu perfil" }, { status: 500 });
  }

  await ensureWelcomeCoffee(supabase, customerId);

  return NextResponse.json({ ok: true });
}
