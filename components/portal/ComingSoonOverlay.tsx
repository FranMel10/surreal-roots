"use client";

import { ReactNode } from "react";
import { useComingSoon } from "@/components/portal/ComingSoonProvider";

// Envuelve cualquier card ya armada para dejarla visualmente presente pero
// no funcional todavía: la atenúa y, al tocarla, muestra el aviso de
// "Aún en construcción" en vez de dejarla completamente inerte.
export function ComingSoonOverlay({
  label = "Próximamente",
  message,
  children,
}: {
  label?: string;
  message?: string;
  children: ReactNode;
}) {
  const { show } = useComingSoon();

  return (
    <button type="button" onClick={() => show(message)} className="relative w-full text-left block">
      <div className="opacity-50 pointer-events-none">{children}</div>
      <span className="absolute top-3 right-3 text-[10px] uppercase tracking-wide bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-2 py-1 rounded-sm">
        {label}
      </span>
    </button>
  );
}
