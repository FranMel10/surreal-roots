import { cookies } from "next/headers";

// Pickup/delivery del pedido en curso. La identidad del cliente ya no va
// en cookie: sale de Clerk (correo) → customers.clerk_user_id.
const CUSTOMER_COOKIE = "sr_customer_id";
const ORDER_CONTEXT_COOKIE = "sr_order_context";

// sr_referral guarda el código del comercio aliado que mandó a esta persona
// (la setea /aliados/ref/[code]). Se lee al crear la orden para atribuir el
// referido y se borra ahí mismo.
const REFERRAL_COOKIE = "sr_referral";

// sr_customer_id identifica al cliente para todo /portal (dashboard,
// cashback, historial) — tiene que sobrevivir días, no solo un pedido.
const CUSTOMER_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 días

// sr_order_context es pickup/delivery del pedido en curso. Cookie de sesión:
// al cerrar el navegador no le queda a la siguiente persona en el mismo teléfono.

// El aliado comparte su link una vez y la persona puede tardar días en
// ordenar — la atribución tiene que sobrevivir eso, como la sesión.
const REFERRAL_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 días

export type OrderContext =
  | { type: "pickup"; locationId: string }
  | { type: "delivery"; address: string };

export function orderContextCookieValue(params: {
  locationId?: string | null;
  address?: string | null;
}): string | null {
  if (params.locationId) {
    return JSON.stringify({ type: "pickup", locationId: params.locationId } satisfies OrderContext);
  }
  if (params.address) {
    return JSON.stringify({ type: "delivery", address: params.address } satisfies OrderContext);
  }
  return null;
}

function baseCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  };
}

export function customerSessionCookieOptions() {
  return { ...baseCookieOptions(), maxAge: CUSTOMER_COOKIE_MAX_AGE };
}

export function orderContextCookieOptions() {
  // Sin maxAge: cookie de sesión. Al cerrar el navegador no le queda el pickup
  // a la siguiente persona en el mismo teléfono.
  return { ...baseCookieOptions() };
}

export function referralCookieOptions() {
  return { ...baseCookieOptions(), maxAge: REFERRAL_COOKIE_MAX_AGE };
}

export const SESSION_COOKIE_NAMES = {
  customerId: CUSTOMER_COOKIE,
  orderContext: ORDER_CONTEXT_COOKIE,
  referral: REFERRAL_COOKIE,
};

export function getCustomerIdFromCookies(): string | null {
  return cookies().get(CUSTOMER_COOKIE)?.value ?? null;
}

export function getReferralCodeFromCookies(): string | null {
  return cookies().get(REFERRAL_COOKIE)?.value ?? null;
}

export function getOrderContextFromCookies(): OrderContext | null {
  const raw = cookies().get(ORDER_CONTEXT_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<OrderContext> & { locationId?: string; address?: string };
    if (
      parsed?.type === "pickup" &&
      typeof parsed.locationId === "string" &&
      /^[0-9a-f-]{36}$/i.test(parsed.locationId)
    ) {
      return { type: "pickup", locationId: parsed.locationId };
    }
    if (parsed?.type === "delivery" && typeof parsed.address === "string" && parsed.address.trim()) {
      return { type: "delivery", address: parsed.address };
    }
    return null;
  } catch {
    return null;
  }
}
