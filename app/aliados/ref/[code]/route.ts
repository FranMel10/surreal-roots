import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { SESSION_COOKIE_NAMES, referralCookieOptions } from "@/lib/session";

// Landing de referido del lado del aliado: el comercio comparte
// /aliados/ref/SUCODIGO (en su local, su bio, sus grupos). Guardamos el
// código en cookie y mandamos a la persona a empezar su pedido; la
// atribución se cierra en /api/orders cuando la orden se crea.
//
// Es un route handler y no una page porque no hay nada que mostrar: setear
// cookie y redirigir. La URL no colisiona con /aliados/[slug] — el segmento
// estático 'ref' gana, y ese slug tiene un solo nivel.
export async function GET(req: NextRequest, { params }: { params: { code: string } }) {
  const code = decodeURIComponent(params.code).trim().toUpperCase();

  const supabase = createServiceClient();
  const { data: business } = await supabase
    .from("allied_businesses")
    .select("id, referral_code")
    .eq("referral_code", code)
    .eq("is_active", true)
    .maybeSingle();

  // Código inexistente o negocio inactivo: no explotamos ni acusamos a
  // nadie, simplemente cae en el directorio.
  if (!business) {
    return NextResponse.redirect(new URL("/aliados", req.nextUrl.origin));
  }

  const res = NextResponse.redirect(new URL("/order", req.nextUrl.origin));
  res.cookies.set(SESSION_COOKIE_NAMES.referral, business.referral_code!, referralCookieOptions());
  return res;
}
