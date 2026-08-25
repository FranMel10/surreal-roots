"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Reward = {
  id: string;
  title: string;
  description: string | null;
  points_cost: number;
  sort_order: number | null;
  is_active: boolean;
};

export function RewardForm({ reward }: { reward?: Reward }) {
  const router = useRouter();
  const isEditing = !!reward;

  const [title, setTitle] = useState(reward?.title ?? "");
  const [description, setDescription] = useState(reward?.description ?? "");
  const [pointsCost, setPointsCost] = useState(
    reward?.points_cost != null ? String(reward.points_cost) : ""
  );
  const [sortOrder, setSortOrder] = useState(
    reward?.sort_order != null ? String(reward.sort_order) : "0"
  );
  const [isActive, setIsActive] = useState(reward?.is_active ?? true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!title.trim() || !pointsCost) {
      setError("Título y costo en puntos son obligatorios.");
      return;
    }

    setLoading(true);

    const payload = {
      title: title.trim(),
      description: description.trim(),
      pointsCost: Number(pointsCost),
      sortOrder: Number(sortOrder) || 0,
      isActive,
    };

    const res = await fetch(
      isEditing ? `/api/rewards/${reward!.id}` : "/api/rewards",
      {
        method: isEditing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar la recompensa");
      return;
    }

    router.push("/admin/recompensas");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div>
        <label className="block text-sm mb-1">Título</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Descripción</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Costo en puntos</label>
        <input
          type="number"
          step="1"
          min="0"
          value={pointsCost}
          onChange={(e) => setPointsCost(e.target.value)}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <div>
        <label className="block text-sm mb-1">Orden (menor = primero)</label>
        <input
          type="number"
          step="1"
          value={sortOrder}
          onChange={(e) => setSortOrder(e.target.value)}
          className="w-full rounded-sm border border-[var(--border)] bg-[var(--card)] px-4 py-2 outline-none focus:border-clay"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
        Activa (visible para canjear)
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
      >
        {loading ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear recompensa"}
      </button>
    </form>
  );
}