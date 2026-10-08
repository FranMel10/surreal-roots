import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { normalizeCustomerPhone } from "@/lib/customer/phone";
import { ensureWelcomeCoffee } from "@/lib/welcome/fairCoffee";

export async function PATCH(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
  const birthdayRaw = typeof body?.birthday === "string" ? body.birthday.trim() : "";
  const phoneRaw = typeof body?.phone === "string" ? body.phone.trim() : "";

  if (!name) {
    return NextResponse.json({ error: "Ingresá tu nombre" }, { status: 400 });
  }

  if (!birthdayRaw || !/^\d{4}-\d{2}-\d{2}$/.test(birthdayRaw)) {
    return NextResponse.json({ error: "Ingresá tu cumpleaños" }, { status: 400 });
  }

  let phone_number: string | null = null;
  if (phoneRaw) {
    phone_number = normalizeCustomerPhone(phoneRaw);
    if (!phone_number) {
      return NextResponse.json({ error: "El teléfono no es válido" }, { status: 400 });
    }
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("customers")
    .update({ name, birthday: birthdayRaw, phone_number })
    .eq("id", customerId);

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json({ error: "Ese teléfono ya está en otra cuenta" }, { status: 409 });
    }
    console.error("Error actualizando perfil:", error);
    return NextResponse.json({ error: "No se pudo guardar tu perfil" }, { status: 500 });
  }

  const welcome = await ensureWelcomeCoffee(supabase, customerId);

  return NextResponse.json({ ok: true, welcome });
}
