export function money(value: number) {
  return `$${Number(value).toFixed(2)}`;
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function variantLabel(options: Record<string, string> | null | undefined) {
  if (!options) return "";
  return Object.entries(options)
    .filter(([, value]) => value)
    .map(([, value]) => value)
    .join(" · ");
}

export function lineKey(productId: string, variantId: string | null) {
  return variantId ? `${productId}:${variantId}` : productId;
}
