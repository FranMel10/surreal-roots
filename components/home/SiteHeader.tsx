"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";

const LINKS = [
  { href: "/menu", label: "Menú" },
  { href: "/soyamarket", label: "SOYAMARKET" },
  { href: "/aliados", label: "Aliados" },
  { href: "/portal", label: "Portal" },
  { href: "/afiliate", label: "Afiliate" },
] as const;

export function SiteHeader({ compact = false, showTheme = true }: { compact?: boolean; showTheme?: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("overflow-hidden", open);
    return () => document.body.classList.remove("overflow-hidden");
  }, [open]);

  return (
    <header className="relative z-50 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3">
        <Link href="/" className="sr-press font-display text-lg sm:text-xl tracking-tight shrink-0 inline-block">
          Surreal Roots
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="sr-press inline-block hover:text-clay">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 ml-auto">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sr-press text-sm hover:text-clay"
            aria-label={`Instagram ${INSTAGRAM_HANDLE}`}
          >
            Instagram
          </a>
          {showTheme ? (
            <div className="hidden md:block">
              <ThemeToggle />
            </div>
          ) : null}
          {compact ? null : (
            <button
              type="button"
              className="sr-press md:hidden w-10 h-10 rounded-md border border-[var(--border)] flex flex-col items-center justify-center gap-1.5"
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span className={`block h-0.5 w-5 bg-current transition-transform ${open ? "translate-y-2 rotate-45" : ""}`} />
              <span className={`block h-0.5 w-5 bg-current transition-opacity ${open ? "opacity-0" : ""}`} />
              <span className={`block h-0.5 w-5 bg-current transition-transform ${open ? "-translate-y-2 -rotate-45" : ""}`} />
            </button>
          )}
        </div>
      </div>

      {!compact && open ? (
        <div className="md:hidden border-t border-[var(--border)] px-4 pb-4 grid gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="py-3 text-sm border-b border-[var(--border)] last:border-b-0"
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="py-3 text-sm border-b border-[var(--border)]"
            onClick={() => setOpen(false)}
          >
            Instagram {INSTAGRAM_HANDLE}
          </a>
          {showTheme ? (
            <div className="pt-3">
              <ThemeToggle />
            </div>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}
