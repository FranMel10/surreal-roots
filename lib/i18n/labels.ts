import type { Locale } from "@/lib/i18n/locale";

const CATEGORY: Record<string, { es: string; en: string }> = {
  apparel: { es: "Ropa", en: "Apparel" },
  accessories: { es: "Accesorios", en: "Accessories" },
  collectibles: { es: "Coleccionables", en: "Collectibles" },
  "limited-drops": { es: "Ediciones limitadas", en: "Limited Drops" },
};

const TOKEN: Record<string, { es: string; en: string }> = {
  Apparel: { es: "Ropa", en: "Apparel" },
  Accessories: { es: "Accesorios", en: "Accessories" },
  Collectibles: { es: "Coleccionables", en: "Collectibles" },
  "Limited Drops": { es: "Ediciones limitadas", en: "Limited Drops" },
  "NEW DROP": { es: "NUEVO DROP", en: "NEW DROP" },
  "LIMITED EDITION": { es: "EDICIÓN LIMITADA", en: "LIMITED EDITION" },
  Fit: { es: "Corte", en: "Fit" },
  Size: { es: "Talla", en: "Size" },
  Regular: { es: "Regular", en: "Regular" },
  Oversized: { es: "Oversize", en: "Oversized" },
};

const PRODUCT_DESCRIPTION: Record<string, { es?: string; en: string }> = {
  "surreal-club-tee": {
    en: "Black tee. SURREAL CLUB on the front and the three-eyed cat in a cup on the back. Regular is $20. Oversized is $22. Sizes M, L, and XL.",
  },
};

export function categoryLabel(locale: Locale, slug: string, fallback: string) {
  return CATEGORY[slug]?.[locale] ?? fallback;
}

export function tokenLabel(locale: Locale, value: string) {
  return TOKEN[value]?.[locale] ?? value;
}

export function phraseLabel(locale: Locale, phrase: string) {
  if (!phrase) return phrase;
  return phrase
    .split(" · ")
    .map((part) => tokenLabel(locale, part))
    .join(" · ");
}

export function productDescription(locale: Locale, slug: string, fallback: string | null) {
  const overlay = PRODUCT_DESCRIPTION[slug]?.[locale];
  return overlay ?? fallback;
}
