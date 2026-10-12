"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { safeInternalPath } from "@/lib/paths";
import { DirectionsLink } from "@/components/order/DirectionsLink";

type PickupChoice = {
  id: string;
  name: string;
  address: string;
  directionsUrl: string | null;
};

export function PickupChoices({
  next,
  handoff,
  stores,
}: {
  next: string;
  handoff: PickupChoice[];
  stores: PickupChoice[];
}) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function choose(locationId: string) {
    if (pendingId) return;
    setPendingId(locationId);
    setError("");

    try {
      const res = await fetch("/order/continue", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locationId, next }),
      });
      const data = (await res.json().catch(() => null)) as { next?: string } | null;
      if (!res.ok) {
        setPendingId(null);
        setError("No se pudo guardar el punto de retiro. Probá de nuevo.");
        return;
      }
      router.push(safeInternalPath(data?.next, next));
    } catch {
      setPendingId(null);
      setError("No se pudo guardar el punto de retiro. Probá de nuevo.");
    }
  }

  return (
    <div className="max-w-md mx-auto grid gap-3">
      {handoff.map((loc) => (
        <button
          key={loc.id}
          type="button"
          disabled={pendingId !== null}
          onClick={() => choose(loc.id)}
          className="sr-press w-full text-left rounded-[24px] border border-[#C5A572] bg-[var(--card)] p-5 disabled:opacity-60"
        >
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#C5A572] mb-1">En mano</p>
          <p className="font-display text-2xl leading-tight">Recogés con Francisco</p>
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-2">
            Francisco Armando te lo entrega. Te escribimos para cuadrar el lugar y la hora.
          </p>
        </button>
      ))}
      {stores.map((loc) => (
        <div key={loc.id} className="rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-4">
          <button
            type="button"
            disabled={pendingId !== null}
            onClick={() => choose(loc.id)}
            className="sr-press w-full text-left disabled:opacity-60"
          >
            <p className="font-medium">{loc.name}</p>
            <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-1">{loc.address}</p>
          </button>
          {loc.directionsUrl ? (
            <DirectionsLink href={loc.directionsUrl} className="sr-press mt-3 inline-flex text-sm text-clay" />
          ) : null}
        </div>
      ))}
      {error ? <p className="text-center text-sm text-clay">{error}</p> : null}
    </div>
  );
}
