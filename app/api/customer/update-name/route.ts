import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCustomerIdFromCookies } from "@/lib/session";

export async function POST(req: NextRequest) {
  const customerId = getCustomerIdFromCookies();
  if (!customerId) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  const { name } = await req.json();
  if (!name || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ error: "Ingresá tu nombre" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("customers")
    .update({ name: name.trim() })
    .eq("id", customerId);

  if (error) {
    console.error("Error actualizando nombre:", error);
    return NextResponse.json({ error: "No se pudo guardar tu nombre" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}