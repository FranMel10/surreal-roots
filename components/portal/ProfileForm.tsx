"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ProfileForm({ name, birthday }: { name: string; birthday: string | null }) {
  const router = useRouter();
  const [fullName, setFullName] = useState(name);
  const [date, setDate] = useState(birthday ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSaved(false);

    if (!fullName.trim()) {
      setError("Ingresá tu nombre");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/customer/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: fullName, birthday: date || null }),
    });
    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar");
      return;
    }

    setSaved(true);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 grid gap-4 mb-6">
      <div>
        <label className="block text-sm mb-1">Nombre</label>
        <input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>
      <div>
        <label className="block text-sm mb-1">Cumpleaños</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-4 py-2 outline-none focus:border-clay"
        />
        <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-1">
          Lo usamos para saludarte. El cupón automático de cumple viene después.
        </p>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-clay">Perfil actualizado</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-3 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Guardando..." : "Guardar perfil"}
      </button>
    </form>
  );
}
