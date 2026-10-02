"use client";

import { useEffect } from "react";
import { clearGuestCartStorage } from "@/lib/cart/CartContext";

/** La home es pública: si no hay login, no dejamos el carrito de la visita anterior. */
export function ClearGuestCartOnHome() {
  useEffect(() => {
    clearGuestCartStorage();
  }, []);
  return null;
}
