"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Benefit = {
  id: string;
  title: string;
  description: string | null;
  starts_on: string | null;
  ends_on: string | null;
  is_active: boolean;
};

const INPUT_CLASS =
  "w-full rounded-sm border border-[var(--border)] bg-transparent px-3 py-1.5 outline-none focus:border-clay";

export function BenefitsEditor({ businessId, benefits: initial }: { businessId: string; benefits: Benefit[] }) {
  const router = useRouter();
  const [benefits, setBenefits] = useState(initial);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  // Formulario de alta, separado de la edición en línea de los existentes.
  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newEndsOn, setNewEndsOn] = useState("");
  const [creating, setCreating] = useState(false);

  function updateLocal(id: string, patch: Partial<Benefit>) {
    setBenefits((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
  }

  async function handleSave(benefit: Benefit) {
    setSavingId(benefit.id);
    setError("");

    const res = await fetch(`/api/admin/allied-benefits/${benefit.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: benefit.title,
        description: benefit.description ?? "",
        startsOn: benefit.starts_on,
        endsOn: benefit.ends_on,
        isActive: benefit.is_active,
      }),
    });

    setSavingId(null);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar el beneficio");
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!newTitle.trim()) {
      setError("El beneficio necesita un título.");
      return;
    }

    setCreating(true);

    const res = await fetch("/api/admin/allied-benefits", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessId,
        title: newTitle.trim(),
        description: newDescription.trim(),
        endsOn: newEndsOn || null,
      }),
    });

    const data = await res.json().catch(() => ({}));
    setCreating(false);

    if (!res.ok) {
      setError(data.error ?? "No se pudo crear el beneficio");
      return;
    }

    setBenefits((prev) => [
      ...prev,
      {
        id: data.id,
        title: newTitle.trim(),
        description: newDescription.trim() || null,
        starts_on: null,
        ends_on: newEndsOn || null,
        is_active: true,
      },
    ]);
    setNewTitle("");
    setNewDescription("");
    setNewEndsOn("");
    router.refresh();
  }

  return (
    <div className="grid gap-4">
      {error && <p className="text-sm text-red-600">{error}</p>}

      {benefits.length === 0 && (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Este negocio todavía no tiene beneficios. Sin al menos uno, su ficha aparece en /aliados pero sin
          nada que reclamar.
        </p>
      )}

      {benefits.map((benefit) => (
        <div key={benefit.id} className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 grid gap-3">
          <input
            value={benefit.title}
            onChange={(e) => updateLocal(benefit.id, { title: e.target.value })}
            placeholder="10% de descuento"
            className={INPUT_CLASS}
          />

          <textarea
            value={benefit.description ?? ""}
            onChange={(e) => updateLocal(benefit.id, { description: e.target.value })}
            rows={2}
            placeholder="Condiciones: en compras mayores a $10, no acumulable..."
            className={INPUT_CLASS}
          />

          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs mb-1 text-espresso-400 dark:text-espresso-100">Desde</label>
              <input
                type="date"
                value={benefit.starts_on ?? ""}
                onChange={(e) => updateLocal(benefit.id, { starts_on: e.target.value || null })}
                className="rounded-sm border border-[var(--border)] bg-transparent px-3 py-1.5 outline-none focus:border-clay"
              />
            </div>

            <div>
              <label className="block text-xs mb-1 text-espresso-400 dark:text-espresso-100">Hasta</label>
              <input
                type="date"
                value={benefit.ends_on ?? ""}
                onChange={(e) => updateLocal(benefit.id, { ends_on: e.target.value || null })}
                className="rounded-sm border border-[var(--border)] bg-transparent px-3 py-1.5 outline-none focus:border-clay"
              />
            </div>

            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={benefit.is_active}
                onChange={(e) => updateLocal(benefit.id, { is_active: e.target.checked })}
              />
              Activo
            </label>

            <button
              onClick={() => handleSave(benefit)}
              disabled={savingId === benefit.id}
              className="ml-auto text-sm rounded-sm bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-3 py-1.5 hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {savingId === benefit.id ? "Guardando..." : "Guardar"}
            </button>
          </div>

          <p className="text-xs text-espresso-400 dark:text-espresso-100">
            Fechas vacías = beneficio permanente.
          </p>
        </div>
      ))}

      <form
        onSubmit={handleCreate}
        className="rounded-md border border-dashed border-[var(--border)] p-4 grid gap-3"
      >
        <p className="text-sm font-medium">Agregar beneficio</p>

        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="10% de descuento"
          className={INPUT_CLASS}
        />

        <textarea
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          rows={2}
          placeholder="Condiciones (opcional)"
          className={INPUT_CLASS}
        />

        <div className="flex items-end gap-3">
          <div>
            <label className="block text-xs mb-1 text-espresso-400 dark:text-espresso-100">
              Vigente hasta (opcional)
            </label>
            <input
              type="date"
              value={newEndsOn}
              onChange={(e) => setNewEndsOn(e.target.value)}
              className="rounded-sm border border-[var(--border)] bg-transparent px-3 py-1.5 outline-none focus:border-clay"
            />
          </div>

          <button
            type="submit"
            disabled={creating}
            className="ml-auto text-sm rounded-sm border border-[var(--border)] px-3 py-1.5 hover:border-clay transition-colors disabled:opacity-50"
          >
            {creating ? "Creando..." : "Agregar"}
          </button>
        </div>
      </form>
    </div>
  );
}
