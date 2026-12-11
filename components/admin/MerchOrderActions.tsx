"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MerchOrderActions({ id, paymentStatus, orderStatus }: { id: string; paymentStatus: string; orderStatus: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function update(next: "confirmed" | "shipped" | "cancelled") {
    setPending(true);
    await fetch(`/api/admin/merch/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus: next }),
    });
    setPending(false);
    router.refresh();
  }

  if (paymentStatus !== "paid") {
    return (
      <button type="button" disabled={pending || orderStatus === "cancelled"} onClick={() => update("cancelled")} className="text-sm text-red-700">
        Cancelar y devolver stock
      </button>
    );
  }

  return (
    <div className="flex gap-2">
      <button type="button" disabled={pending} onClick={() => update("shipped")} className="text-sm text-clay">
        Marcar enviado
      </button>
      <button type="button" disabled={pending} onClick={() => update("confirmed")} className="text-sm">
        Confirmado
      </button>
    </div>
  );
}
