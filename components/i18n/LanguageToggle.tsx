"use client";

import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/locale";
import { useLocale } from "@/components/i18n/LocaleProvider";

export function LanguageToggle({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const next: Locale = locale === "es" ? "en" : "es";
  const label = locale === "es" ? "Cambiar a inglés" : "Switch to Spanish";

  function switchLocale() {
    document.cookie = `${LOCALE_COOKIE}=${next};path=/;max-age=31536000;samesite=lax`;
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={switchLocale}
      aria-label={label}
      title={label}
      className={`sr-press inline-grid h-10 w-10 place-items-center ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.4 2.7 3.6 5.7 3.6 9s-1.2 6.3-3.6 9c-2.4-2.7-3.6-5.7-3.6-9s1.2-6.3 3.6-9z" />
      </svg>
      <span className="sr-only">{next.toUpperCase()}</span>
    </button>
  );
}
