"use client";

import { useState } from "react";

export function MerchShippingForm({ shippingCost }: { shippingCost: number }) {
  const [value, setValue] = useState(String(shippingCost));
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const response = await fetch("/api/admin/merch/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shippingCost: Number(value) }),
    });
    setPending(false);
    setMessage(response.ok ? "Guardado." : "No se pudo guardar.");
  }

  return (
    <form onSubmit={save} className="grid max-w-sm gap-3">
      <label className="grid gap-1 text-sm">
        Costo de envío en dólares
        <input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          className="rounded-md border border-[var(--border)] bg-white px-3 py-2"
        />
      </label>
      <button type="submit" disabled={pending} className="w-fit rounded-md bg-espresso-900 px-4 py-2 text-sm text-cream">
        Guardar
      </button>
      {message ? <p className="text-sm">{message}</p> : null}
    </form>
  );
}
