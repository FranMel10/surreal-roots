import Link from "next/link";

export function OrderBackLink({ href, label = "Volver" }: { href: string; label?: string }) {
  return (
    <div className="max-w-md mx-auto mb-6">
      <Link href={href} className="sr-press inline-flex items-center gap-1.5 text-sm text-clay">
        <span aria-hidden>←</span>
        {label}
      </Link>
    </div>
  );
}
