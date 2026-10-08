import { NextResponse } from "next/server";

// La cuenta entra por Clerk. Esta ruta devolvía el código de verificación
// a quien la llamara, así que queda cerrada.
export async function POST() {
  return NextResponse.json({ error: "No disponible" }, { status: 404 });
}
