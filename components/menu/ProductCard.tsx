"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart/CartContext";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_url: string | null;
};

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 flex gap-4">
      <Link href={`/producto/${product.id}`} className="shrink-0">
        <div className="w-20 h-20 rounded-sm bg-espresso-50 dark:bg-espresso-700 overflow-hidden">
          {product.image_url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          )}
        </div>
      </Link>

      <div className="flex-1 flex flex-col justify-between">
        <Link href={`/producto/${product.id}`}>
          <p className="font-medium">{product.name}</p>
          {product.description && (
            <p className="text-sm text-espresso-400 dark:text-espresso-100 line-clamp-2">
              {product.description}
            </p>
          )}
        </Link>
        <div className="flex items-center justify-between mt-2">
          <span className="font-medium">${product.price.toFixed(2)}</span>
          <button
            onClick={() =>
              addItem({
                productId: product.id,
                name: product.name,
                price: product.price,
                imageUrl: product.image_url,
              })
            }
            className="w-8 h-8 rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 font-medium hover:opacity-90 transition-opacity"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
}
