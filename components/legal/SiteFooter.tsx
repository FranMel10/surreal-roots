import Link from "next/link";
import { LEGAL_LINKS } from "@/lib/legal/links";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";
import { getLocale } from "@/lib/i18n/getLocale";
import { homeCopy } from "@/lib/i18n/home";

export function SiteFooter({ compact = false }: { compact?: boolean }) {
  const labels = homeCopy(getLocale()).footer;
  return (
    <footer className={`px-4 sm:px-6 ${compact ? "pt-8 pb-4" : "pt-12 pb-16"} border-t border-[var(--border)]`}>
      <div className="max-w-4xl mx-auto grid gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <p className="font-display text-lg">Surreal Roots Coffee</p>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="sr-press text-sm text-espresso-400 hover:text-clay dark:text-espresso-100"
          >
            Instagram {INSTAGRAM_HANDLE}
          </a>
        </div>
        <nav className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-espresso-400 dark:text-espresso-100" aria-label="Legal">
          {LEGAL_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="sr-press hover:text-clay">
              {labels[link.href]}
            </Link>
          ))}
        </nav>
        <p className="text-xs text-espresso-400 dark:text-espresso-100">El Salvador</p>
      </div>
    </footer>
  );
}
