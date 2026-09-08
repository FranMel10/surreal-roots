import { NextRequest, NextResponse } from "next/server";
import { orderContextCookieOptions, orderContextCookieValue, SESSION_COOKIE_NAMES } from "@/lib/session";
import { safeInternalPath } from "@/lib/paths";

export async function GET(req: NextRequest) {
  const locationId = req.nextUrl.searchParams.get("location");
  if (!locationId) {
    return NextResponse.redirect(new URL("/order", req.url));
  }

  const next = safeInternalPath(req.nextUrl.searchParams.get("next"), "/checkout");
  const value = orderContextCookieValue({ locationId });
  const res = NextResponse.redirect(new URL(next, req.url));
  if (value) {
    res.cookies.set(SESSION_COOKIE_NAMES.orderContext, value, orderContextCookieOptions());
  }
  return res;
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const address = typeof body?.address === "string" ? body.address.trim() : "";
  if (!address) {
    return NextResponse.json({ error: "Ingresá una dirección" }, { status: 400 });
  }

  const next = safeInternalPath(typeof body?.next === "string" ? body.next : null, "/checkout");
  const value = orderContextCookieValue({ address });
  const res = NextResponse.json({ ok: true, next });
  if (value) {
    res.cookies.set(SESSION_COOKIE_NAMES.orderContext, value, orderContextCookieOptions());
  }
  return res;
}
