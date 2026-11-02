import { NextRequest, NextResponse } from "next/server";
import { orderContextCookieOptions, orderContextCookieValue, SESSION_COOKIE_NAMES } from "@/lib/session";
import { safeInternalPath } from "@/lib/paths";
import { getActivePickupLocation } from "@/lib/orders/pickupLocations";

function setPickupCookie(res: NextResponse, locationId: string) {
  const value = orderContextCookieValue({ locationId });
  if (value) {
    res.cookies.set(SESSION_COOKIE_NAMES.orderContext, value, orderContextCookieOptions());
  }
}

export const dynamic = "force-dynamic";

function noStore(res: NextResponse) {
  res.headers.set("Cache-Control", "no-store");
  return res;
}

/**
 * La elección es un enlace (GET), no un fetch. En el iPhone instalado el service
 * worker se queda con el fetch y la pantalla no cambia. Una navegación normal sí pasa.
 * No usar <Link>: el prefetch elegiría la sucursal sin que la persona toque.
 */
export async function GET(req: NextRequest) {
  const next = safeInternalPath(req.nextUrl.searchParams.get("next"), "/checkout");
  const locationId = req.nextUrl.searchParams.get("locationId")?.trim() ?? "";

  if (!locationId) {
    return noStore(
      NextResponse.redirect(new URL(`/order/location?next=${encodeURIComponent(next)}`, req.url), 303)
    );
  }

  const location = await getActivePickupLocation(locationId);
  if (!location) {
    return noStore(
      NextResponse.redirect(new URL(`/order/location?next=${encodeURIComponent(next)}`, req.url), 303)
    );
  }

  const res = NextResponse.redirect(new URL(next, req.url), 303);
  setPickupCookie(res, location.id);
  return noStore(res);
}

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const body = await req.json().catch(() => null);
    const next = safeInternalPath(typeof body?.next === "string" ? body.next : null, "/checkout");
    const locationId = typeof body?.locationId === "string" ? body.locationId.trim() : "";

    if (locationId) {
      const location = await getActivePickupLocation(locationId);
      if (!location) {
        return NextResponse.json({ error: "Elegí un punto de retiro" }, { status: 400 });
      }
      const res = NextResponse.json({ ok: true, next });
      setPickupCookie(res, location.id);
      return res;
    }

    const address = typeof body?.address === "string" ? body.address.trim() : "";
    if (!address) {
      return NextResponse.json({ error: "Ingresá una dirección" }, { status: 400 });
    }

    const value = orderContextCookieValue({ address });
    const res = NextResponse.json({ ok: true, next });
    if (value) {
      res.cookies.set(SESSION_COOKIE_NAMES.orderContext, value, orderContextCookieOptions());
    }
    return res;
  }

  const form = await req.formData().catch(() => null);
  const locationId = typeof form?.get("locationId") === "string" ? String(form.get("locationId")).trim() : "";
  const next = safeInternalPath(typeof form?.get("next") === "string" ? String(form.get("next")) : null, "/checkout");
  const location = await getActivePickupLocation(locationId);
  if (!location) {
    return NextResponse.redirect(new URL(`/order/location?next=${encodeURIComponent(next)}`, req.url), 303);
  }

  // 303 convierte el POST en GET. Un 307 reenvía el POST y Safari (sobre todo la app instalada) dice que no puede abrir la página.
  const res = NextResponse.redirect(new URL(next, req.url), 303);
  setPickupCookie(res, location.id);
  return res;
}
