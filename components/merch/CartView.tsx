"use client";

import Link from "next/link";
import { money } from "@/lib/merch/format";
import { useMerchCart } from "@/lib/merch/cart";
import { MerchImage } from "@/components/merch/MerchImage";

export function CartView() {
  const { items, subtotal, updateQuantity, removeItem } = useMerchCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="font-merch text-4xl">La bolsa está vacía</h1>
        <Link href="/merch" className="mt-6 inline-block bg-[#171717] px-6 py-3 text-xs uppercase tracking-[0.2em] text-white">
          Ver la colección
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-4xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div>
        <h1 className="font-merch text-4xl sm:text-5xl">Bolsa</h1>
        <ul className="mt-6 divide-y divide-[#171717]/10">
          {items.map((item) => (
            <li key={`${item.productId}:${item.variantId ?? ""}`} className="flex gap-4 py-4">
              <div className="relative h-24 w-20 shrink-0 bg-[#171717]">
                {item.imageUrl ? <MerchImage src={item.imageUrl} alt="" className="object-cover" sizes="80px" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium">{item.name}</p>
                {item.variantLabel ? <p className="text-sm text-[#171717]/60">{item.variantLabel}</p> : null}
                <p className="mt-1 text-sm">{money(item.price)}</p>
                <div className="mt-3 flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={item.quantity}
                    aria-label={`Cantidad de ${item.name}`}
                    onChange={(event) => updateQuantity(item.productId, item.variantId, Number(event.target.value) || 1)}
                    className="w-16 border border-[#171717]/20 bg-white px-2 py-1 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variantId)}
                    className="text-[10px] uppercase tracking-[0.16em] text-[#F16B35]"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <aside className="h-fit border border-[#171717]/10 bg-white p-4">
        <p className="text-[10px] uppercase tracking-[0.18em]">Subtotal</p>
        <p className="mt-1 text-2xl">{money(subtotal)}</p>
        <p className="mt-2 text-xs text-[#171717]/60">El envío se calcula al pagar. El total final lo confirma el servidor.</p>
        <Link href="/merch/checkout" className="mt-4 block bg-[#002D96] px-4 py-3 text-center text-xs uppercase tracking-[0.2em] text-white">
          Checkout
        </Link>
      </aside>
    </div>
  );
}
