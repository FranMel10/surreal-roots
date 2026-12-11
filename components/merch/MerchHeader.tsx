"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMerchCart } from "@/lib/merch/cart";
import { InstagramLink } from "@/components/ui/InstagramLink";
import { LanguageToggle } from "@/components/i18n/LanguageToggle";
import { useLocale } from "@/components/i18n/LocaleProvider";
import { merchCopy } from "@/lib/i18n/merch";

export function MerchHeader({ signedIn }: { signedIn: boolean }) {
  const { itemCount } = useMerchCart();
  const copy = merchCopy(useLocale());
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  function search(event: React.FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/merch?q=${encodeURIComponent(q)}` : "/merch");
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#171717]/10 bg-[#F4F1EA]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="text-[10px] uppercase tracking-[0.22em] text-[#002D96]">
          Surreal Roots
        </Link>
        <Link href="/merch" className="font-merch text-xl leading-none tracking-tight sm:text-2xl">
          Surreal Merch
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <InstagramLink />
          <LanguageToggle />
          <button
            type="button"
            aria-label={copy.search}
            onClick={() => setOpen((value) => !value)}
            className="grid h-10 w-10 place-items-center"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
              <circle cx="11" cy="11" r="6" />
              <path d="m16 16 4 4" />
            </svg>
          </button>
          {signedIn ? (
            <Link href="/merch/orders" className="hidden text-[10px] uppercase tracking-[0.18em] sm:inline">
              {copy.orders}
            </Link>
          ) : null}
          <Link href="/merch/cart" aria-label={copy.bag} className="relative grid h-10 w-10 place-items-center">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7">
              <path d="M6 8h12l-1 12H7L6 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {itemCount > 0 ? (
              <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center bg-[#FFDE59] px-1 text-[10px] font-medium text-[#171717]">
                {itemCount > 9 ? "9+" : itemCount}
              </span>
            ) : null}
          </Link>
        </div>
      </div>
      {open ? (
        <form onSubmit={search} className="mx-auto flex max-w-6xl gap-2 px-4 pb-3 sm:px-6">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={copy.search}
            aria-label={copy.searchMerch}
            className="w-full border border-[#171717]/20 bg-white px-3 py-2 text-sm outline-none"
          />
          <button type="submit" className="bg-[#171717] px-4 text-[10px] uppercase tracking-[0.18em] text-white">
            {copy.search}
          </button>
        </form>
      ) : null}
    </header>
  );
}
