import { SiteHeader } from "@/components/home/SiteHeader";
import { SiteFooter } from "@/components/legal/SiteFooter";
import { LEGAL_UPDATED } from "@/lib/legal/links";

export function LegalArticle({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen">
      <SiteHeader />
      <article className="max-w-2xl mx-auto px-6 py-12 text-sm leading-relaxed">
        <h1 className="font-display text-3xl sm:text-4xl mb-2">{title}</h1>
        <p className="text-espresso-400 dark:text-espresso-100 mb-8">
          Surreal Roots Coffee · El Salvador · Última actualización: {LEGAL_UPDATED}
        </p>
        <div className="grid gap-4 [&_h2]:font-display [&_h2]:text-xl [&_h2]:pt-3 [&_h3]:font-medium [&_h3]:pt-1 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:grid [&_ul]:gap-1 [&_a]:text-clay [&_a]:underline">
          {children}
        </div>
      </article>
      <SiteFooter />
    </div>
  );
}
