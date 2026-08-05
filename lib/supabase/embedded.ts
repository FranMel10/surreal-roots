// Sin tipos generados, supabase-js infiere toda relación embebida como array
// aunque en runtime una relación to-one (ej: benefit_redemptions → customers
// por FK) devuelva un objeto suelto. Este helper normaliza las dos formas en
// un solo lugar, en vez de castear a mano en cada route y arriesgarse a que
// el cast mienta.
export function embeddedOne<T>(embedded: unknown): T | null {
  if (!embedded) return null;
  if (Array.isArray(embedded)) return (embedded[0] as T) ?? null;
  return embedded as T;
}
