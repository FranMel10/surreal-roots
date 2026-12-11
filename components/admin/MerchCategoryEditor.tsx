"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/merch/format";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  display_order: number;
};

export function MerchCategoryEditor({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function create(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/admin/merch/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        slug: slugify(name),
        description: null,
        isActive: true,
        displayOrder: categories.length + 1,
      }),
    });
    if (!response.ok) {
      setError("No se pudo crear.");
      return;
    }
    setName("");
    router.refresh();
  }

  async function save(category: Category, patch: Partial<Category>) {
    const next = { ...category, ...patch };
    await fetch("/api/admin/merch/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: next.id,
        name: next.name,
        slug: next.slug,
        description: next.description,
        isActive: next.is_active,
        displayOrder: next.display_order,
      }),
    });
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      {categories.map((category) => (
        <div key={category.id} className="grid gap-2 rounded-2xl border border-[var(--border)] bg-white p-4 text-sm dark:bg-[var(--card)] sm:grid-cols-[1fr_auto]">
          <div>
            <p className="font-medium">{category.name}</p>
            <p className="text-espresso-400">{category.slug}</p>
          </div>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={category.is_active}
              onChange={(event) => save(category, { is_active: event.target.checked })}
            />
            Visible
          </label>
        </div>
      ))}
      <form onSubmit={create} className="flex gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nueva categoría"
          className="flex-1 rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
          required
        />
        <button type="submit" className="rounded-md bg-espresso-900 px-4 py-2 text-sm text-cream">
          Agregar
        </button>
      </form>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
