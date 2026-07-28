import { createHmac, timingSafeEqual } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

// https://docs.wompi.sv/webhook/validar-webhook — el header wompi_hash es el
// HMAC-SHA256 (hex) del body crudo, usando el API Secret como clave. Hay que
// leer el body como texto ANTES de parsearlo: si se re-serializa el JSON el
// hash ya no coincide (espaciado/orden de keys puede variar).
function isValidWompiSignature(rawBody: string, receivedHash: string | null): boolean {
  const secret = process.env.WOMPI_API_SECRET;
  if (!secret || !receivedHash) return false;

  const expectedHex = createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");

  const expected = Buffer.from(expectedHex, "hex");
  const received = Buffer.from(receivedHash, "hex");
  if (expected.length !== received.length) return false;

  return timingSafeEqual(expected, received);
}

// Payload documentado en https://docs.wompi.sv/webhook/definicion-webhook —
// la doc no enumera todos los valores posibles de ResultadoTransaccion, así
// que solo tratamos "ExitosaAprobada" como pago exitoso; cualquier otro
// valor se ignora (no marca la orden como paid) hasta confirmar el resto.
type WompiWebhookPayload = {
  IdTransaccion: string;
  ResultadoTransaccion: string;
  EnlacePago?: {
    Id: number;
    IdentificadorEnlaceComercio: string;
  };
};

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const receivedHash = req.headers.get("wompi_hash");

  if (!isValidWompiSignature(rawBody, receivedHash)) {
    return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
  }

  let payload: WompiWebhookPayload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Payload inválido" }, { status: 400 });
  }

  const identificadorEnlaceComercio = payload.EnlacePago?.IdentificadorEnlaceComercio;
  const idEnlaceWompi = payload.EnlacePago?.Id != null ? String(payload.EnlacePago.Id) : null;

  if (!identificadorEnlaceComercio && !idEnlaceWompi) {
    return NextResponse.json({ received: true }); // no trae con qué correlacionar, se ignora
  }

  if (payload.ResultadoTransaccion === "ExitosaAprobada") {
    const supabase = createServiceClient();
    let query = supabase
      .from("orders")
      .update({
        status: "paid",
        wompi_transaction_id: payload.IdTransaccion,
        updated_at: new Date().toISOString(),
      })
      .eq("status", "pending_payment"); // evita reprocesar si el webhook llega duplicado

    // .eq() en vez de .or() con string interpolado: el valor viene del
    // payload externo y no queremos construir sintaxis de filtro a mano.
    query = identificadorEnlaceComercio
      ? query.eq("identificador_enlace_comercio", identificadorEnlaceComercio)
      : query.eq("id_enlace_wompi", idEnlaceWompi as string);

    await query;
  }

  return NextResponse.json({ received: true });
}
