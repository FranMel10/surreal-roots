/** Enlace de publicidad de un premio: ruta interna o https. */
export function parsePromoUrl(raw: string | null | undefined): string | null {
  const value = (raw ?? "").trim();
  if (!value) return null;

  if (value.startsWith("https://")) {
    try {
      const url = new URL(value);
      if (url.protocol !== "https:") return null;
      return url.toString();
    } catch {
      return null;
    }
  }

  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("://")) {
    return value;
  }

  return null;
}

export function isExternalPromoUrl(url: string) {
  return url.startsWith("https://");
}

export function promoCtaLabel(url: string, custom?: string | null) {
  const label = custom?.trim();
  if (label) return label;
  if (url.includes("instagram.com")) return "Ver en Instagram";
  if (url === "/menu" || url.endsWith("/menu")) return "Ver en el menú";
  return "Ver más";
}
