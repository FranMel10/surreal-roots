"use client";

import { useComingSoon } from "@/components/portal/ComingSoonProvider";

export function LogoutButton() {
  const { show } = useComingSoon();

  return (
    <button
      onClick={() => show("Cerrar sesión — Aún en construcción 🚧")}
      className="w-full rounded-md border border-[var(--border)] px-4 py-3 text-sm font-medium hover:border-clay transition-colors"
    >
      Cerrar sesión
    </button>
  );
}
