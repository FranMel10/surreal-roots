"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart/CartContext";

export function CartWidget() {
  const { items, itemCount, subtotal, updateQuantity, removeItem } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-40 flex items-center gap-2 rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-5 py-3 font-medium shadow-lg hover:opacity-90 transition-opacity"
      >
        Carrito
        {itemCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 rounded-full bg-clay text-cream text-xs px-1.5">
            {itemCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-sm h-full bg-[var(--card)] border-l border-[var(--border)] p-6 flex flex-col">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl">Tu carrito</h2>
              <button onClick={() => setOpen(false)} className="text-sm text-espresso-400 dark:text-espresso-100">
                Cerrar
              </button>
            </div>

            <div className="flex-1 overflow-y-auto grid gap-4">
              {items.length === 0 ? (
                <p className="text-sm text-espresso-400 dark:text-espresso-100">Todavía no agregaste productos.</p>
              ) : (
                items.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-sm">{item.name}</p>
                      <p className="text-xs text-espresso-400 dark:text-espresso-100">${item.price.toFixed(2)} c/u</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        className="w-7 h-7 rounded-sm border border-[var(--border)]"
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        className="w-7 h-7 rounded-sm border border-[var(--border)]"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-xs text-espresso-400 dark:text-espresso-100 ml-1"
                      >
                        Quitar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="pt-4 border-t border-[var(--border)] mt-4">
                <div className="flex justify-between text-sm mb-4">
                  <span>Subtotal</span>
                  <span className="font-medium">${subtotal.toFixed(2)}</span>
                </div>
                <Link
                  href="/checkout"
                  onClick={() => setOpen(false)}
                  className="block text-center w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity"
                >
                  Ir al checkout
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
