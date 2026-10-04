"use client";

import { useState } from "react";

type Category = { id: string; name: string; sort_order: number };

export function CategoriesEditor({ categories: initial }: { categories: Category[] }) {
  const [categories, setCategories] = useState(initial);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  function updateLocal(id: string, patch: Partial<Category>) {
    setCategories((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  async function handleSave(category: Category) {
    setSavingId(category.id);
    setError("");

    const res = await fetch(`/api/admin/categories/${category.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: category.name, sortOrder: category.sort_order }),
    });

    setSavingId(null);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar la categoría");
    }
  }

  return (
    <div className="grid gap-3">
      {error && <p className="text-sm text-red-600">{error}</p>}

      {categories
        .slice()
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((category) => (
          <div
            key={category.id}
            className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 flex flex-wrap items-center gap-3"
          >
            <input
              value={category.name}
              onChange={(e) => updateLocal(category.id, { name: e.target.value })}
              className="min-w-0 flex-1 basis-40 rounded-sm border border-[var(--border)] bg-transparent px-3 py-1.5 outline-none focus:border-clay"
            />
            <input
              type="number"
              value={category.sort_order}
              onChange={(e) => updateLocal(category.id, { sort_order: Number(e.target.value) })}
              className="w-20 rounded-sm border border-[var(--border)] bg-transparent px-3 py-1.5 outline-none focus:border-clay"
              title="Orden de despliegue"
            />
            <button
              onClick={() => handleSave(category)}
              disabled={savingId === category.id}
              className="text-sm rounded-sm bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-3 py-1.5 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {savingId === category.id ? "Guardando..." : "Guardar"}
            </button>
          </div>
        ))}
    </div>
  );
}
