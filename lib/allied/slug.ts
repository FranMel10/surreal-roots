import { createServiceClient } from "@/lib/supabase/server";

// El slug va en la URL pública (/aliados/fernandos-cakes), así que se
// normalizan acentos y ñ antes de tirar todo lo que no sea alfanumérico.
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // "Fernando's Café" → "Fernando's Cafe"
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// slug es unique en la tabla: si dos negocios se llaman parecido, el
// segundo recibe sufijo numérico en vez de hacer fallar el insert con un
// error de constraint que el admin no sabría interpretar.
export async function uniqueSlug(
  supabase: ReturnType<typeof createServiceClient>,
  name: string,
  excludeId?: string
): Promise<string> {
  const base = slugify(name) || "aliado";
  let candidate = base;

  for (let suffix = 2; suffix < 100; suffix++) {
    let query = supabase.from("allied_businesses").select("id").eq("slug", candidate);
    if (excludeId) query = query.neq("id", excludeId);

    const { data } = await query.maybeSingle();
    if (!data) return candidate;

    candidate = `${base}-${suffix}`;
  }

  // 99 negocios con el mismo nombre no va a pasar, pero mejor un slug feo
  // que un loop infinito o un insert que explota.
  return `${base}-${Date.now()}`;
}
