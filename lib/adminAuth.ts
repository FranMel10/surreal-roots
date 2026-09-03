// Mismo patrón que antes (HMAC con un secreto de servidor), pero usando
// Web Crypto API en lugar del módulo "crypto" de Node: el middleware corre
// en el Edge Runtime, que no soporta el módulo "crypto" de Node.js.
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

function getSecret(): string | null {
  return process.env.ADMIN_JWT_SECRET || null;
}

async function getKey(): Promise<CryptoKey> {
  const secret = getSecret();
  if (!secret) throw new Error("Falta ADMIN_JWT_SECRET en las variables de entorno");
  const encoder = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  // Comparación en tiempo constante sin depender de Buffer/Node.
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

async function sign(payload: string): Promise<string> {
  const key = await getKey();
  const encoder = new TextEncoder();
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return toHex(signature);
}

export async function createAdminSessionToken(): Promise<string> {
  const payload = JSON.stringify({ exp: Date.now() + SESSION_TTL_MS });
  const payloadBase64 = Buffer.from(payload).toString("base64url");
  const signature = await sign(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

export async function verifyAdminSessionToken(token: string | undefined | null): Promise<boolean> {
  if (!token || !getSecret()) return false;
  const [payloadBase64, signature] = token.split(".");
  if (!payloadBase64 || !signature) return false;

  const expected = await sign(payloadBase64);
  if (!timingSafeEqualHex(expected, signature)) return false;

  try {
    const payload = JSON.parse(Buffer.from(payloadBase64, "base64url").toString());
    return typeof payload.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}

export const ADMIN_SESSION_COOKIE = "admin_session";