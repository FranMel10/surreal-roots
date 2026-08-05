import { randomBytes } from "crypto";

// Server-only: importa crypto, así que no puede entrar a un componente
// "use client". Los helpers de vigencia/formato están en ./benefits.ts.

// El código se dicta en voz alta en la caja del aliado, así que el alfabeto
// omite I, O, 0 y 1 (se confunden al hablar y al leer). Son 32 caracteres,
// que divide exacto a 256 — el módulo sobre un byte no introduce sesgo.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_LENGTH = 5;

// 24 h alcanza para que alguien reclame en el portal y pase por el local el
// mismo día o al siguiente, sin que los códigos sin usar queden vivos para
// siempre.
const REDEMPTION_TTL_HOURS = 24;

export function generateRedemptionCode(): string {
  const bytes = randomBytes(CODE_LENGTH);
  const body = Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
  return `SR-${body}`;
}

export function redemptionExpiresAt(from: Date = new Date()): string {
  return new Date(from.getTime() + REDEMPTION_TTL_HOURS * 60 * 60 * 1000).toISOString();
}

// El admin puede pegar el código con espacios, en minúsculas o sin el
// prefijo SR-. Normalizamos antes de buscar para que "sr 4f2k9", "4F2K9" y
// "SR-4F2K9" sean el mismo código.
export function normalizeRedemptionCode(input: string): string {
  const cleaned = input.toUpperCase().replace(/[^A-Z0-9]/g, "");

  // El cuerpo siempre mide CODE_LENGTH, así que tomar los últimos N resuelve
  // el prefijo sin romper códigos cuyo cuerpo empiece con S o R (ambas están
  // en el alfabeto): "SRABC" tal cual sigue siendo SR-SRABC, no SR-ABC.
  return `SR-${cleaned.slice(-CODE_LENGTH)}`;
}
