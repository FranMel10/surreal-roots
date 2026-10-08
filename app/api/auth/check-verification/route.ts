import { NextResponse } from "next/server";

// La cuenta entra por Clerk. Esta ruta podía devolver el perfil de un cliente
// y dejar una cookie con su id, así que queda cerrada.
export async function GET() {
  return NextResponse.json({ error: "No disponible" }, { status: 404 });
}
