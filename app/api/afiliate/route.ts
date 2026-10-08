import { NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { AFFILIATE_INBOX } from "@/lib/site";
import { clientIp, isRateLimited } from "@/lib/security/rateLimit";

const bodySchema = z.object({
  kind: z.enum(["local", "vendedor"]),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(8).max(20),
  message: z.string().trim().min(10).max(2000),
  company: z.string().optional(),
});

const KIND_LABEL = {
  local: "Local",
  vendedor: "Vendedor asociado",
} as const;

export async function POST(req: Request) {
  const supabase = createServiceClient();
  if (await isRateLimited(supabase, `afiliate:${clientIp(req)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Ya recibimos varios mensajes. Esperá un rato y volvé a escribir." }, { status: 429 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisá nombre, correo, teléfono y el mensaje." }, { status: 400 });
  }

  if (parsed.data.company?.trim()) {
    return NextResponse.json({ ok: true });
  }

  const { kind, name, email, phone, message } = parsed.data;
  const { error: saveError } = await supabase.from("affiliate_inquiries").insert({
    name,
    email,
    phone,
    kind,
    message,
  });

  if (saveError) {
    return NextResponse.json({ error: "No se pudo guardar la solicitud." }, { status: 500 });
  }

  try {
    const requestOrigin = new URL(req.url).origin;
    const origin = requestOrigin.includes("localhost") ? "https://surrealrootscoffee.com" : requestOrigin;
    const mailed = await fetch(`https://formsubmit.co/ajax/${AFFILIATE_INBOX}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: origin,
        Referer: `${origin}/afiliate`,
      },
      body: JSON.stringify({
        _subject: `Afiliado Surreal Roots — ${KIND_LABEL[kind]}`,
        _template: "table",
        _captcha: "false",
        _replyto: email,
        Nombre: name,
        Correo: email,
        Teléfono: phone,
        Tipo: KIND_LABEL[kind],
        Mensaje: message,
      }),
    });
    const payload = (await mailed.json().catch(() => null)) as { success?: string | boolean } | null;
    const ok = mailed.ok && (payload?.success === true || payload?.success === "true");
    if (!ok) {
      console.error("No se pudo enviar la solicitud de afiliado:", payload);
    }
  } catch (err) {
    console.error("No se pudo enviar la solicitud de afiliado:", err);
  }

  return NextResponse.json({ ok: true });
}
