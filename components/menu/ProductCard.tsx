"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/lib/cart/CartContext";
import { catalogShot } from "@/lib/catalog/shots";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
};

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const shot = catalogShot(product.name);
  const img = shot?.src ?? product.image_url;
  const title = shot?.displayName ?? product.name;
  const description = shot?.description ?? product.description;

  return (
    <article className="sr-lift rounded-[24px] border border-[var(--border)] bg-[var(--card)] overflow-hidden">
      <Link href={`/producto/${product.id}`} className="block">
        <div className={`relative aspect-[4/5] ${shot?.badge === "Saturnalia" ? "bg-[#F6F1EA]" : "bg-espresso-900"}`}>
          {img ? (
            <Image
              src={img}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className={shot?.badge === "Saturnalia" ? "object-contain" : "object-cover"}
            />
          ) : null}
        </div>
      </Link>

      <div className="p-5">
        {shot?.badge || shot?.limited ? (
          <p className="text-clay text-xs uppercase tracking-[0.18em] mb-1">
            {shot.badge ?? "Edición limitada"}
          </p>
        ) : null}
        <Link href={`/producto/${product.id}`}>
          <h3 className="font-display text-2xl mb-2">{title}</h3>
          {description ? (
            <p className="text-[15px] leading-relaxed text-[var(--fg)]/80 mb-4 whitespace-pre-line">{description}</p>
          ) : null}
        </Link>
        <div className="flex items-center justify-between gap-3">
          <span className="font-display text-xl">${Number(product.price).toFixed(2)}</span>
          <button
            type="button"
            onClick={() =>
              addItem({
                productId: product.id,
                name: title,
                price: product.price,
                imageUrl: img,
              })
            }
            className="sr-press rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-5 py-2 text-sm font-medium"
            aria-label={`Agregar ${title} al carrito`}
          >
            Agregar
          </button>
        </div>
      </div>
    </article>
  );
}
