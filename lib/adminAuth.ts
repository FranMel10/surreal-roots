import { createHmac, timingSafeEqual } from "crypto";

// Mismo patrón que la validación de firma de Wompi: HMAC con un secreto de
// servidor, sin librerías externas. El token es "payload.firma", donde
// payload es solo la fecha de expiración en base64.
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

function getSecret(): string {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret) throw new Error("Falta ADMIN_JWT_SECRET en las variables de entorno");
  return secret;
}

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function createAdminSessionToken(): string {
  const payload = JSON.stringify({ exp: Date.now() + SESSION_TTL_MS });
  const payloadBase64 = Buffer.from(payload).toString("base64url");
  return `${payloadBase64}.${sign(payloadBase64)}`;
}

export function verifyAdminSessionToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payloadBase64, signature] = token.split(".");
  if (!payloadBase64 || !signature) return false;

  const expected = Buffer.from(sign(payloadBase64), "hex");
  const received = Buffer.from(signature, "hex");
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return false;

  try {
    const payload = JSON.parse(Buffer.from(payloadBase64, "base64url").toString());
    return typeof payload.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export const ADMIN_SESSION_COOKIE = "admin_session";