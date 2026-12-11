export const LOCALES = ["es", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const LOCALE_COOKIE = "sr_lang";

export function parseLocale(value: string | undefined | null): Locale {
  return value === "en" ? "en" : "es";
}
