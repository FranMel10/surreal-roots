"use client";

import Link from "next/link";

export function Header() {
  return (
    <header className="fixed top-0 inset-x-0 z-40 pt-[env(safe-area-inset-top)] bg-[var(--bg)]/95 backdrop-blur-md">
      <div className="h-14 px-5 max-w-2xl mx-auto flex items-center justify-between">
        <div className="leading-tight">
          <p className="font-display text-[22px] text-cream">Surreal Roots</p>
          <p className="text-[10px] uppercase tracking-[0.28em] text-[var(--gold)]">Coffee</p>
        </div>

        <Link
          href="/portal/perfil"
          aria-label="Mi perfil"
          className="w-10 h-10 rounded-full border border-[var(--border)] bg-espresso-900/80 text-cream/90 flex items-center justify-center"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
            <circle cx="12" cy="8" r="3.5" />
            <path d="M5 19c1.4-3.2 3.9-5 7-5s5.6 1.8 7 5" />
          </svg>
        </Link>
      </div>
    </header>
  );
}
