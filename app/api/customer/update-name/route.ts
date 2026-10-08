import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { ensureWelcomeCoffee } from "@/lib/welcome/fairCoffee";

export async function POST(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { name } = await req.json().catch(() => ({}));
  const trimmed = typeof name === "string" ? name.trim().slice(0, 80) : "";
  if (!trimmed) {
    return NextResponse.json({ error: "Ingresá tu nombre" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("customers")
    .update({ name: trimmed })
    .eq("id", customerId);

  if (error) {
    console.error("Error actualizando nombre:", error);
    return NextResponse.json({ error: "No se pudo guardar tu nombre" }, { status: 500 });
  }

  await ensureWelcomeCoffee(supabase, customerId);

  return NextResponse.json({ ok: true });
}
