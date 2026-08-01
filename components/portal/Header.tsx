"use client";

import Link from "next/link";
import { useComingSoon } from "@/components/portal/ComingSoonProvider";

export function Header({ greeting, customerName }: { greeting: string; customerName: string | null }) {
  const { show } = useComingSoon();

  return (
    <header className="fixed top-0 inset-x-0 z-40 h-[90px] bg-[var(--bg)] border-b border-[var(--border)] px-6 flex flex-col justify-center gap-1">
      <div className="flex items-center justify-between">
        <span className="font-display text-lg">Surreal Roots</span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => show("Todavía no hay notificaciones — Aún en construcción 🚧")}
            aria-label="Notificaciones"
            className="w-9 h-9 rounded-full border border-[var(--border)] flex items-center justify-center hover:border-clay transition-colors"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
              <path d="M10 20a2 2 0 0 0 4 0" />
            </svg>
          </button>

          <Link
            href="/portal/perfil"
            aria-label="Mi perfil"
            className="w-9 h-9 rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 flex items-center justify-center text-xs font-medium"
          >
            {customerName?.[0]?.toUpperCase() ?? "S"}
          </Link>
        </div>
      </div>

      <p className="text-sm text-espresso-400 dark:text-espresso-100 truncate">
        {greeting}
        {customerName ? `, ${customerName}` : ""}
      </p>
    </header>
  );
}
