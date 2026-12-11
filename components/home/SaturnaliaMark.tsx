"use client";

import { useLocale } from "@/components/i18n/LocaleProvider";
import { homeCopy } from "@/lib/i18n/home";

function Holly({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 16" className={className} aria-hidden>
      <path d="M4 9c0-3 2.2-5 4.2-5 1.2 0 2 .6 2.8 1.6C11.8 4.6 12.6 4 13.8 4 15.8 4 18 6 18 9c0 2.2-1.4 3.6-3.2 3.6-1 0-1.8-.5-2.8-1.4-1 .9-1.8 1.4-2.8 1.4C5.4 12.6 4 11.2 4 9z" fill="#2F6B45" />
      <path d="M7.2 8.2c.8-1.6 2-2.4 3-2.4" fill="none" stroke="#1E4A30" strokeWidth="0.6" />
      <circle cx="12" cy="8.2" r="1.7" fill="#A33B32" />
    </svg>
  );
}

export function SaturnaliaMark({ onDark = false }: { onDark?: boolean }) {
  const tone = onDark ? "text-[#E8C98A]" : "text-[#8F3A32]";
  const season = homeCopy(useLocale()).season;
  return (
    <p className={`inline-flex items-center justify-center gap-2 text-xs uppercase tracking-[0.22em] ${tone}`}>
      <Holly className="h-4 w-6" />
      {season}
      <Holly className="h-4 w-6 -scale-x-100" />
    </p>
  );
}
