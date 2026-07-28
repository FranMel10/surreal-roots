import { NextRequest, NextResponse } from "next/server";
import { crearEnlacePago } from "@/lib/wompi";

export async function GET(req: NextRequest) {
  const origin = req.nextUrl.origin;

  try {
    const resultado = await crearEnlacePago({
      identificadorEnlaceComercio: `test-${Date.now()}`,
      monto: 1,
      nombreProducto: "Prueba de conexión",
      urlRedirect: `${origin}/menu`,
      urlWebhook: `${origin}/api/webhooks/wompi`,
    });

    return NextResponse.json(resultado);
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
