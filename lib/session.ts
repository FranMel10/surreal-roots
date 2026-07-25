import { cookies } from "next/headers";

// Cookies httpOnly seteadas por /api/auth/check-verification al confirmarse
// el código por WhatsApp. Guardan quién es el cliente y qué eligió antes de
// verificar (pickup+sucursal o delivery+dirección), para que /menu y
// /checkout no dependan de query params que se pierden entre navegaciones.
const CUSTOMER_COOKIE = "sr_customer_id";
const ORDER_CONTEXT_COOKIE = "sr_order_context";
const COOKIE_MAX_AGE = 60 * 60 * 2; // 2 horas, alcanza para completar un pedido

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

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  };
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
