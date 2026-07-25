"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart/CartContext";

type Product = {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
};

export function ProductDetailActions({ product }: { product: Product }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);

  function handleAdd() {
    addItem(
      { productId: product.id, name: product.name, price: product.price, imageUrl: product.image_url },
      quantity
    );
    router.push("/menu");
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <button
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          className="w-9 h-9 rounded-sm border border-[var(--border)]"
        >
          −
        </button>
        <span className="w-8 text-center">{quantity}</span>
        <button
          onClick={() => setQuantity((q) => q + 1)}
          className="w-9 h-9 rounded-sm border border-[var(--border)]"
        >
          +
        </button>
      </div>

      <button
        onClick={handleAdd}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity"
      >
        Agregar al carrito · ${(product.price * quantity).toFixed(2)}
      </button>
    </div>
  );
}
