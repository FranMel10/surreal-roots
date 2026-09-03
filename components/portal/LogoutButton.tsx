"use client";

import { useState } from "react";
import { useClerk } from "@clerk/nextjs";

export function LogoutButton() {
  const { signOut } = useClerk();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch("/api/auth/logout", { method: "POST" });
    await signOut({ redirectUrl: "/" });
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="w-full rounded-md border border-[var(--border)] px-4 py-3 text-sm font-medium hover:border-clay transition-colors disabled:opacity-50"
    >
      {loading ? "Saliendo..." : "Cerrar sesión"}
    </button>
  );
}
