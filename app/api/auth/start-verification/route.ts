import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { generateVerificationCode, buildWhatsAppVerifyLink } from "@/lib/whatsapp/verification";

export async function POST(req: NextRequest) {
  const { phoneNumber } = await req.json();

  if (!phoneNumber || !/^\+\d{8,15}$/.test(phoneNumber)) {
    return NextResponse.json(
      { error: "Número inválido. Usá formato internacional, ej: +50370000000" },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();
  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutos

  const { data: verification, error } = await supabase
    .from("whatsapp_verifications")
    .insert({ phone_number: phoneNumber, code, expires_at: expiresAt.toISOString() })
    .select()
    .single();

  if (error) {
    console.error("Error insertando whatsapp_verifications:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    verificationId: verification.id,
    code,
    whatsappLink: buildWhatsAppVerifyLink(code),
  });
}
