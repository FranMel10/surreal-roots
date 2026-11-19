"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { inputStep } from "@/lib/inventory/units";

export type InventoryRow = {
  id: string;
  name: string;
  kind: "bulk" | "packaging" | "finished";
  baseUnit: string;
  amount: string;
  suffix: string;
};

const inputClass =
  "w-full rounded-xl border border-[var(--border)] bg-[#F6F1EA] px-3 py-2 text-sm outline-none focus:border-clay dark:bg-black/20";

export function InventoryCountForm({ items }: { items: InventoryRow[] }) {
  const router = useRouter();
  const [quantities, setQuantities] = useState<Record<string, string>>(() =>
    Object.fromEntries(items.map((item) => [item.id, item.amount]))
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setQuantities(Object.fromEntries(items.map((item) => [item.id, item.amount])));
  }, [items]);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setMessage("");
    const lines = items.map((item) => ({
      itemId: item.id,
      quantity: Number(quantities[item.id]),
    }));
    if (lines.some((line) => !Number.isFinite(line.quantity) || line.quantity < 0)) {
      setError("Cada cantidad tiene que ser un número de cero para arriba.");
      return;
    }

    setSaving(true);
    const response = await fetch("/api/admin/inventory/count", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lines, note }),
    });
    const data = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(data.error ?? "No se pudo guardar");
      return;
    }
    setNote("");
    setMessage(data.changed > 0 ? "Listo. Quedó anotado en el historial." : "Esas cantidades ya estaban así.");
    router.refresh();
  }

  const groups = [
    { kind: "bulk" as const, title: "Café a granel" },
    { kind: "packaging" as const, title: "Bolsas" },
  ];

  return (
    <form onSubmit={save} className="mt-5 grid gap-5">
      {groups.map((group) => {
        const rows = items.filter((item) => item.kind === group.kind);
        if (rows.length === 0) return null;
        return (
          <section key={group.kind} className="grid gap-3">
            <h3 className="text-sm font-medium text-espresso-400 dark:text-espresso-100">{group.title}</h3>
            {rows.map((item) => (
              <label
                key={item.id}
                className="rounded-2xl border border-[var(--border)] bg-white p-4 shadow-[0_8px_24px_rgba(33,21,17,0.04)] dark:bg-[var(--card)]"
              >
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-medium">{item.name}</span>
                  <span className="font-display text-2xl leading-none">
                    {item.amount} <span className="text-base">{item.suffix}</span>
                  </span>
                </span>
                <span className="mt-3 grid gap-1 text-sm">
                  Cuánto hay ahora
                  <span className="flex items-center gap-2">
                    <input
                      type="number"
                      inputMode="decimal"
                      min="0"
                      step={inputStep(item.baseUnit)}
                      value={quantities[item.id] ?? ""}
                      onChange={(event) =>
                        setQuantities((current) => ({ ...current, [item.id]: event.target.value }))
                      }
                      className={inputClass}
                    />
                    <span className="w-14 shrink-0 text-espresso-400 dark:text-espresso-100">{item.suffix}</span>
                  </span>
                </span>
              </label>
            ))}
          </section>
        );
      })}

      <label className="grid gap-1 text-sm">
        Nota
        <input
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="Opcional. Por ejemplo: lo que hay en la bodega"
          className={inputClass}
        />
      </label>

      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      {message ? <p className="text-sm text-emerald-700">{message}</p> : null}

      <button
        type="submit"
        disabled={saving}
        className="rounded-xl bg-espresso-900 px-4 py-3 text-sm font-medium text-cream disabled:opacity-50"
      >
        {saving ? "Guardando..." : "Guardar conteo"}
      </button>
    </form>
  );
}
