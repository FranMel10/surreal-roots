"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function RegisterServiceWorker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const onAuthPage = pathname.startsWith("/sign-in") || pathname.startsWith("/sign-up");

    if (onAuthPage) {
      return;
    }

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Sin SW la app sigue andando; solo no se puede "instalar".
    });
  }, [pathname]);

  return null;
}
