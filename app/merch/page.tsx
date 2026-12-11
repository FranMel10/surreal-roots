import Link from "next/link";
import { loadActiveCategories, loadCatalog, availableUnits, fromPrice } from "@/lib/merch/catalog";
import { money } from "@/lib/merch/format";
import { isStudioSheet, MerchImage } from "@/components/merch/MerchImage";
import { getLocale } from "@/lib/i18n/getLocale";
import { merchCopy } from "@/lib/i18n/merch";
import { categoryLabel, tokenLabel } from "@/lib/i18n/labels";

export default async function MerchPage({
  searchParams,
}: {
  searchParams: { category?: string; q?: string };
}) {
  const locale = getLocale();
  const copy = merchCopy(locale);
  const [categories, catalog] = await Promise.all([
    loadActiveCategories(),
    loadCatalog({ q: searchParams.q }),
  ]);
  const products = searchParams.category
    ? catalog.products.filter((product) => product.category?.slug === searchParams.category)
    : catalog.products;
  const used = new Set(catalog.products.map((product) => product.category?.slug).filter(Boolean));
  const navCategories = categories.filter((category) => used.has(category.slug));

  const single = products.length === 1 ? products[0] : null;

  return (
    <main>
      <section className="relative min-h-[70vh] bg-[#171717] text-white">
        <MerchImage
          src="/images/merch/surreal-club-market.jpg"
          alt={copy.heroAlt}
          className="opacity-80"
          priority
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#171717]/35 to-[#171717]/20" />
        <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-6xl flex-col justify-end px-4 pb-12 sm:px-6">
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#FFDE59]">{copy.heroKicker}</p>
          <h1 className="mt-3 max-w-3xl font-merch text-5xl leading-[0.9] sm:text-7xl">{copy.heroTitle}</h1>
          <p className="mt-4 max-w-md text-sm sm:text-base">{copy.heroBody}</p>
          <a href="#coleccion" className="mt-8 inline-block w-fit bg-[#FFDE59] px-6 py-3 text-xs uppercase tracking-[0.2em] text-[#171717]">
            {copy.shopCollection}
          </a>
        </div>
      </section>

      <section id="coleccion" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex gap-4 overflow-x-auto border-b border-[#171717]/10 pb-3 text-[11px] uppercase tracking-[0.18em]">
          <CategoryLink href="/merch" active={!searchParams.category} label={copy.all} />
          {navCategories.map((category) => (
            <CategoryLink
              key={category.id}
              href={`/merch?category=${category.slug}`}
              active={searchParams.category === category.slug}
              label={categoryLabel(locale, category.slug, category.name)}
            />
          ))}
        </div>
        {searchParams.q ? <p className="mt-4 text-sm">{copy.results} “{searchParams.q}”</p> : null}

        {catalog.unavailable ? (
          <p className="py-16 text-sm">{copy.unavailable}</p>
        ) : products.length === 0 ? (
          <p className="py-16 text-sm">{copy.empty}</p>
        ) : single ? (
          <Link href={`/merch/${single.slug}`} className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className={`relative aspect-square ${single.main_image && isStudioSheet(single.main_image) ? "bg-[#F4F1EA]" : "bg-[#171717]"}`}>
              {single.main_image ? (
                <MerchImage
                  src={single.main_image}
                  alt={single.name}
                  fit={isStudioSheet(single.main_image) ? "contain" : "cover"}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              ) : null}
            </div>
            <div className="flex flex-col justify-end pb-2">
              {single.badge ? (
                <p className="mb-3 w-fit bg-[#FFDE59] px-2 py-1 text-[10px] uppercase tracking-[0.18em]">{tokenLabel(locale, single.badge)}</p>
              ) : null}
              <h2 className="font-merch text-5xl leading-none">{single.name}</h2>
              <p className="mt-4 text-lg">{copy.from} {money(fromPrice(single, single.variants))}</p>
              <p className="mt-2 text-sm">{availableUnits(single, single.variants) > 0 ? copy.available : copy.soldOut}</p>
              <p className="mt-6 text-xs uppercase tracking-[0.2em] text-[#002D96]">{copy.viewPiece}</p>
            </div>
          </Link>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 lg:grid-cols-3">
            {products.map((product) => (
              <Link key={product.id} href={`/merch/${product.slug}`} className="group">
                <div className={`relative aspect-square ${product.main_image && isStudioSheet(product.main_image) ? "bg-[#F4F1EA]" : "bg-[#171717]"}`}>
                  {product.main_image ? (
                    <MerchImage
                      src={product.main_image}
                      alt={product.name}
                      fit={isStudioSheet(product.main_image) ? "contain" : "cover"}
                      sizes="(max-width: 1024px) 50vw, 33vw"
                    />
                  ) : null}
                </div>
                {product.badge ? (
                  <p className="mt-3 text-[10px] uppercase tracking-[0.16em] text-[#F16B35]">{tokenLabel(locale, product.badge)}</p>
                ) : null}
                <h2 className="mt-1 text-sm uppercase tracking-[0.08em]">{product.name}</h2>
                <p className="text-sm">{money(fromPrice(product, product.variants))}</p>
                <p className="text-xs text-[#171717]/60">{availableUnits(product, product.variants) > 0 ? copy.available : copy.soldOut}</p>
              </Link>
            ))}
          </div>
        )}
        </section>

      <section className="bg-[#002D96] px-4 py-16 text-white sm:px-6">
        <div className="mx-auto max-w-6xl">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#FFDE59]">{copy.editorialKicker}</p>
          <h2 className="mt-3 max-w-3xl font-merch text-4xl leading-none sm:text-6xl">{copy.editorialTitle}</h2>
          <p className="mt-4 max-w-md text-sm text-white/80">{copy.editorialBody}</p>
        </div>
      </section>
    </main>
  );
}

function CategoryLink({ href, label, active }: { href: string; label: string; active: boolean }) {
  return (
    <Link href={href} className={`shrink-0 pb-1 ${active ? "border-b-2 border-[#171717]" : "text-[#171717]/50"}`}>
      {label}
    </Link>
  );
}
