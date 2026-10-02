"use client";

import { createContext, useContext, useEffect, useMemo, useState, ReactNode } from "react";
import { useAuth } from "@clerk/nextjs";

export type CartItem = {
  productId: string;
  name: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const LEGACY_KEY = "sr_cart";
const GUEST_KEY = "sr_cart_guest";
const USER_PREFIX = "sr_cart_user_";
const GUEST_MAX_AGE_MS = 45 * 60 * 1000;

function userKey(userId: string) {
  return `${USER_PREFIX}${userId}`;
}

function parseItems(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const data = JSON.parse(raw) as unknown;
    if (Array.isArray(data)) return data as CartItem[];
    if (data && typeof data === "object" && Array.isArray((data as { items?: unknown }).items)) {
      const wrapped = data as { items: CartItem[]; at?: number };
      if (typeof wrapped.at === "number" && Date.now() - wrapped.at > GUEST_MAX_AGE_MS) return [];
      return wrapped.items;
    }
    return [];
  } catch {
    return [];
  }
}

function readGuest(): CartItem[] {
  if (typeof window === "undefined") return [];
  return parseItems(sessionStorage.getItem(GUEST_KEY));
}

function writeGuest(items: CartItem[]) {
  if (items.length === 0) {
    sessionStorage.removeItem(GUEST_KEY);
    return;
  }
  sessionStorage.setItem(GUEST_KEY, JSON.stringify({ items, at: Date.now() }));
}

export function clearGuestCartStorage() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(GUEST_KEY);
  localStorage.removeItem(LEGACY_KEY);
}

function readUser(userId: string): CartItem[] {
  return parseItems(localStorage.getItem(userKey(userId)));
}

function writeUser(userId: string, items: CartItem[]) {
  localStorage.setItem(userKey(userId), JSON.stringify(items));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { isLoaded, userId } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!isLoaded) return;

    localStorage.removeItem(LEGACY_KEY);

    if (userId) {
      const guest = readGuest();
      const saved = readUser(userId);
      const next = guest.length > 0 ? guest : saved;
      setItems(next);
      if (guest.length > 0) {
        writeUser(userId, next);
        sessionStorage.removeItem(GUEST_KEY);
      }
    } else {
      setItems(readGuest());
    }
    setHydrated(true);
  }, [isLoaded, userId]);

  useEffect(() => {
    if (!hydrated || !isLoaded) return;
    if (userId) {
      writeUser(userId, items);
      sessionStorage.removeItem(GUEST_KEY);
    } else {
      writeGuest(items);
    }
  }, [items, hydrated, isLoaded, userId]);

  function addItem(item: Omit<CartItem, "quantity">, quantity = 1) {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === item.productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === item.productId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { ...item, quantity }];
    });
  }

  function updateQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) => prev.map((i) => (i.productId === productId ? { ...i, quantity } : i)));
  }

  function removeItem(productId: string) {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  function clear() {
    setItems([]);
  }

  const { itemCount, subtotal } = useMemo(
    () => ({
      itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.quantity * i.price, 0),
    }),
    [items]
  );

  return (
    <CartContext.Provider
      value={{ items, itemCount, subtotal, addItem, updateQuantity, removeItem, clear }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart debe usarse dentro de <CartProvider>");
  return ctx;
}
