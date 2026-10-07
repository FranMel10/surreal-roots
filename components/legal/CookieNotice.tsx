"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const KEY = "sr_cookie_choice";

function hasBottomNav(pathname: string) {
  return (
    pathname.startsWith("/menu") ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/producto") ||
    pathname.startsWith("/confirmacion") ||
    pathname.startsWith("/portal")
  );
}

export function CookieNotice() {
  const pathname = usePathname();
  const [choice, setChoice] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    try {
      setChoice(localStorage.getItem(KEY));
    } catch {
      setChoice(null);
    }
  }, []);

  if (pathname.startsWith("/admin") || choice !== null) return null;

  function save(value: "accepted" | "declined") {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // Si el navegador bloquea el almacenamiento, el aviso se oculta igual en esta visita.
    }
    setChoice(value);
  }

  const aboveNav = hasBottomNav(pathname);

  return (
    <div
      role="region"
      aria-label="Cookies y términos"
      className={`fixed inset-x-3 z-[45] max-w-xl mx-auto rounded-[22px] border border-[var(--border)] bg-[var(--card)] shadow-[0_16px_40px_rgba(18,10,6,0.28)] p-4 sm:p-5 ${
        aboveNav
          ? "bottom-[calc(env(safe-area-inset-bottom)+5.25rem)]"
          : "bottom-[calc(env(safe-area-inset-bottom)+0.75rem)]"
      }`}
    >
      <p className="text-sm leading-relaxed">
        Usamos cookies necesarias para el pedido, la sesión y recordar cómo lo querés. Podés leer los{" "}
        <Link href="/terminos" className="text-clay underline">
          Términos y Condiciones
        </Link>
        , la{" "}
        <Link href="/privacidad" className="text-clay underline">
          Política de Privacidad
        </Link>{" "}
        y la{" "}
        <Link href="/cookies" className="text-clay underline">
          Política de Cookies
        </Link>
        . No hace falta aceptar para seguir mirando el sitio.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => save("declined")}
          className="sr-press rounded-full border border-[var(--border)] px-4 py-2.5 text-sm font-medium"
        >
          No, gracias
        </button>
        <button
          type="button"
          onClick={() => save("accepted")}
          className="sr-press rounded-full bg-espresso-900 text-cream dark:bg-cream dark:text-espresso-900 px-4 py-2.5 text-sm font-medium"
        >
          Aceptar
        </button>
      </div>
    </div>
  );
}
