"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export type DiscountVoucher = {
  id?: string;
  code: string;
  name: string;
  amount: number;
  per_libra: boolean;
  active: boolean;
  max_uses: number | null;
  uses_count?: number;
};

export function VoucherForm({ voucher }: { voucher?: DiscountVoucher }) {
  const router = useRouter();
  const isEditing = !!voucher?.id;
  const [name, setName] = useState(voucher?.name ?? "Sin abre fácil");
  const [code, setCode] = useState(voucher?.code ?? "");
  const [amount, setAmount] = useState(voucher ? String(voucher.amount) : "1");
  const [perLibra, setPerLibra] = useState(voucher?.per_libra ?? true);
  const [maxUses, setMaxUses] = useState(voucher?.max_uses != null ? String(voucher.max_uses) : "");
  const [active, setActive] = useState(voucher?.active ?? true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name: name.trim(),
      code: code.trim(),
      amount: Number(amount),
      perLibra,
      maxUses: maxUses.trim() === "" ? null : Number(maxUses),
      active,
    };

    const res = await fetch(isEditing ? `/api/admin/vouchers/${voucher!.id}` : "/api/admin/vouchers", {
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
      setName("Sin abre fácil");
      setCode("");
      setAmount("1");
      setPerLibra(true);
      setMaxUses("");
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
          <label className="block text-sm mb-1">Código</label>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            autoComplete="off"
            spellCheck={false}
            placeholder="PREMIUM1"
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 uppercase outline-none focus:border-clay"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-sm mb-1">Descuento en USD</label>
          <input
            type="number"
            min="0.01"
            max="100"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-clay"
          />
        </div>
        <div>
          <label className="block text-sm mb-1">Usos máximos</label>
          <input
            type="number"
            min="1"
            step="1"
            value={maxUses}
            onChange={(e) => setMaxUses(e.target.value)}
            placeholder="Sin límite"
            className="w-full rounded-sm border border-[var(--border)] bg-[var(--bg)] px-3 py-2 outline-none focus:border-clay"
          />
        </div>
      </div>

      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          className="mt-1"
          checked={perLibra}
          onChange={(e) => setPerLibra(e.target.checked)}
        />
        <span>
          Por cada libra de café. Para el café sin bolsa abre fácil: $1 se resta por cada libra del pedido.
        </span>
      </label>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
        Activo
      </label>

      {isEditing && (
        <p className="text-xs text-espresso-400 dark:text-espresso-100">
          Usado {voucher?.uses_count ?? 0}
          {voucher?.max_uses != null ? ` de ${voucher.max_uses}` : ""} veces, contando pedidos que todavía no se pagan.
        </p>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear voucher"}
      </button>
    </form>
  );
}
