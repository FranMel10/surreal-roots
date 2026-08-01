import { cookies } from "next/headers";

// Cookies httpOnly seteadas por /api/auth/check-verification al confirmarse
// el código por WhatsApp. Guardan quién es el cliente y qué eligió antes de
// verificar (pickup+sucursal o delivery+dirección), para que /menu y
// /checkout no dependan de query params que se pierden entre navegaciones.
const CUSTOMER_COOKIE = "sr_customer_id";
const ORDER_CONTEXT_COOKIE = "sr_order_context";

// sr_customer_id identifica al cliente para todo /portal (dashboard,
// cashback, historial) — tiene que sobrevivir días, no solo un pedido.
const CUSTOMER_COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 días

// sr_order_context es solo pickup/delivery elegido para EL pedido que se
// está armando ahora mismo — vive poco a propósito, no debe arrastrarse
// entre visitas separadas.
const ORDER_CONTEXT_COOKIE_MAX_AGE = 60 * 60 * 2; // 2 horas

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
  return { ...baseCookieOptions(), maxAge: ORDER_CONTEXT_COOKIE_MAX_AGE };
}

export const SESSION_COOKIE_NAMES = {
  customerId: CUSTOMER_COOKIE,
  orderContext: ORDER_CONTEXT_COOKIE,
};

export function getCustomerIdFromCookies(): string | null {
  return cookies().get(CUSTOMER_COOKIE)?.value ?? null;
}

export function getOrderContextFromCookies(): OrderContext | null {
  const raw = cookies().get(ORDER_CONTEXT_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(raw) as OrderContext;
  } catch {
    return null;
  }
}
