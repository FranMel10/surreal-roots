import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { normalizePhoneNumber } from "@/lib/whatsapp/verification";

// Meta llama a este GET una sola vez, al configurar el webhook en el
// dashboard, para confirmar que el endpoint es tuyo.
export async function GET(req: NextRequest) {
  const params = req.nextUrl.searchParams;
  const mode = params.get("hub.mode");
  const token = params.get("hub.verify_token");
  const challenge = params.get("hub.challenge");

  if (mode === "subscribe" && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
    return new NextResponse(challenge, { status: 200 });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

// Acá llegan los mensajes entrantes reales — esto es lo que Meta
// dispara cuando el cliente toca "Enviar" en WhatsApp. Gratis siempre.
export async function POST(req: NextRequest) {
  const body = await req.json();

  const messages = body?.entry?.[0]?.changes?.[0]?.value?.messages;
  if (!messages || messages.length === 0) {
    return NextResponse.json({ received: true }); // status update u otro evento, lo ignoramos
  }

  const supabase = createServiceClient();

  for (const message of messages) {
    if (message.type !== "text") continue;

    const fromNumber = normalizePhoneNumber(message.from);
    const text = message.text?.body?.trim().toUpperCase();

    if (!text || !/^[A-Z0-9]{5}$/.test(text)) continue; // no parece un código, se ignora

    // Busca una verificación pendiente con ese código, sin importar
    // qué número escribió el cliente en el form (puede diferir del
    // número real de WhatsApp desde el que envía).
    const { data: verification } = await supabase
      .from("whatsapp_verifications")
      .select("*")
      .eq("code", text)
      .is("verified_at", null)
      .gte("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (!verification) continue; // código no existe o ya expiró

    await supabase
      .from("whatsapp_verifications")
      .update({ verified_at: new Date().toISOString(), matched_from_number: fromNumber })
      .eq("id", verification.id);

    // Crea o recupera el perfil del cliente automáticamente
    await supabase
      .from("customers")
      .upsert({ phone_number: fromNumber }, { onConflict: "phone_number", ignoreDuplicates: false });
  }

  return NextResponse.json({ received: true });
}
