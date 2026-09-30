"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type CashbackRule = {
  id?: string;
  name: string;
  rate_percent: number;
  day_of_week: number | null;
  start_date: string | null;
  end_date: string | null;
  min_purchase_amount: number | null;
  active: boolean;
};

export function CashbackRuleForm({ rule }: { rule?: CashbackRule }) {
  const router = useRouter();
  const isEditing = !!rule?.id;
  const [name, setName] = useState(rule?.name ?? "Base");
  const [rate, setRate] = useState(rule?.rate_percent != null ? String(rule.rate_percent) : "1");
  const [dayOfWeek, setDayOfWeek] = useState(rule?.day_of_week != null ? String(rule.day_of_week) : "");
  const [startDate, setStartDate] = useState(rule?.start_date ?? "");
  const [endDate, setEndDate] = useState(rule?.end_date ?? "");
  const [minPurchase, setMinPurchase] = useState(
    rule?.min_purchase_amount != null ? String(rule.min_purchase_amount) : "0"
  );
  const [active, setActive] = useState(rule?.active ?? true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name: name.trim(),
      ratePercent: Number(rate),
      dayOfWeek: dayOfWeek === "" ? null : Number(dayOfWeek),
      startDate: startDate || null,
      endDate: endDate || null,
      minPurchaseAmount: Number(minPurchase) || 0,
      active,
    };

    const res = await fetch(isEditing ? `/api/admin/cashback-rules/${rule!.id}` : "/api/admin/cashback-rules", {
      method: isEditing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "No se pudo guardar");
      return;
    }

    router.refresh();
    if (!isEditing) {
      setName("Base");
      setRate("5");
      setDayOfWeek("");
      setStartDate("");
      setEndDate("");
      setMinPurchase("0");
      setActive(true);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3 rounded-md border border-[var(--border)] bg-[var(--card)] p-4">
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-1">Nombre</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-clay"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">% de cashback</label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-clay"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-1">Solo un día (opcional)</label>
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(e.target.value)}
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-clay"
          >
            <option value="">Todos los días</option>
            <option value="0">Domingo</option>
            <option value="1">Lunes</option>
            <option value="2">Martes</option>
            <option value="3">Miércoles</option>
            <option value="4">Jueves</option>
            <option value="5">Viernes</option>
            <option value="6">Sábado</option>
          </select>
        </div>
        <div>
          <label className="block text-sm mb-1">Compra mínima</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={minPurchase}
            onChange={(e) => setMinPurchase(e.target.value)}
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-clay"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-1">Desde</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-clay"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Hasta</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-clay"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
        Activa
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear regla"}
      </button>
    </form>
  );
}
