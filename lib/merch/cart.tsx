"use client";

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { useAuth } from "@clerk/nextjs";
import { lineKey } from "@/lib/merch/format";

export type MerchCartItem = {
  productId: string;
  variantId: string | null;
  name: string;
  variantLabel: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
};

type MerchCartValue = {
  items: MerchCartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<MerchCartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, variantId: string | null, quantity: number) => void;
  removeItem: (productId: string, variantId: string | null) => void;
  clear: () => void;
};

const MerchCartContext = createContext<MerchCartValue | null>(null);
const GUEST_KEY = "sr_merch_cart_guest";
const USER_PREFIX = "sr_merch_cart_user_";

function parseItems(raw: string | null): MerchCartItem[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    return Array.isArray(data) ? (data as MerchCartItem[]) : [];
  } catch {
    return [];
  }
}

export function MerchCartProvider({ children }: { children: ReactNode }) {
  const { isLoaded, userId } = useAuth();
  const [items, setItems] = useState<MerchCartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;
    if (userId) {
      const guest = parseItems(sessionStorage.getItem(GUEST_KEY));
      const saved = parseItems(localStorage.getItem(`${USER_PREFIX}${userId}`));
      const next = guest.length > 0 ? guest : saved;
      setItems(next);
      if (guest.length > 0) {
        localStorage.setItem(`${USER_PREFIX}${userId}`, JSON.stringify(next));
        sessionStorage.removeItem(GUEST_KEY);
      }
    } else {
      setItems(parseItems(sessionStorage.getItem(GUEST_KEY)));
    }
    setHydrated(true);
  }, [isLoaded, userId]);

  useEffect(() => {
    if (!hydrated || !isLoaded) return;
    if (userId) {
      localStorage.setItem(`${USER_PREFIX}${userId}`, JSON.stringify(items));
      sessionStorage.removeItem(GUEST_KEY);
    } else if (items.length === 0) {
      sessionStorage.removeItem(GUEST_KEY);
    } else {
      sessionStorage.setItem(GUEST_KEY, JSON.stringify(items));
    }
  }, [items, hydrated, isLoaded, userId]);

  function addItem(item: Omit<MerchCartItem, "quantity">, quantity = 1) {
    setItems((prev) => {
      const key = lineKey(item.productId, item.variantId);
      const existing = prev.find((line) => lineKey(line.productId, line.variantId) === key);
      if (existing) {
        return prev.map((line) =>
          lineKey(line.productId, line.variantId) === key
            ? { ...line, quantity: Math.min(10, line.quantity + quantity), price: item.price }
            : line
        );
      }
      return [...prev, { ...item, quantity }];
    });
  }

  function updateQuantity(productId: string, variantId: string | null, quantity: number) {
    const key = lineKey(productId, variantId);
    if (quantity <= 0) {
      setItems((prev) => prev.filter((line) => lineKey(line.productId, line.variantId) !== key));
      return;
    }
    setItems((prev) =>
      prev.map((line) =>
        lineKey(line.productId, line.variantId) === key ? { ...line, quantity: Math.min(10, quantity) } : line
      )
    );
  }

  function removeItem(productId: string, variantId: string | null) {
    const key = lineKey(productId, variantId);
    setItems((prev) => prev.filter((line) => lineKey(line.productId, line.variantId) !== key));
  }

  function clear() {
    setItems([]);
  }

  const { itemCount, subtotal } = useMemo(
    () => ({
      itemCount: items.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: items.reduce((sum, line) => sum + line.quantity * line.price, 0),
    }),
    [items]
  );

  return (
    <MerchCartContext.Provider value={{ items, itemCount, subtotal, addItem, updateQuantity, removeItem, clear }}>
      {children}
    </MerchCartContext.Provider>
  );
}

export function useMerchCart() {
  const ctx = useContext(MerchCartContext);
  if (!ctx) throw new Error("useMerchCart debe usarse dentro de MerchCartProvider");
  return ctx;
}
