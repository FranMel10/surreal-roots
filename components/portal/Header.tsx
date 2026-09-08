"use client";

import Link from "next/link";

export function Header({ greeting, customerName }: { greeting: string; customerName: string | null }) {
  return (
    <header className="fixed top-0 inset-x-0 z-40 h-[90px] bg-[var(--bg)] border-b border-[var(--border)] px-6 flex flex-col justify-center gap-1">
      <div className="flex items-center justify-between">
        <span className="font-display text-lg">Surreal Roots</span>

        <Link
          href="/portal/perfil"
          aria-label="Mi perfil"
          className="w-9 h-9 rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 flex items-center justify-center text-xs font-medium"
        >
          {customerName?.[0]?.toUpperCase() ?? "S"}
        </Link>
      </div>

      <p className="text-sm text-espresso-400 dark:text-espresso-100 truncate">
        {greeting}
        {customerName ? `, ${customerName}` : ""}
      </p>
    </header>
  );
}
