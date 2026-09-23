"use client";

import { useState } from "react";

export function RedeemCodeCard({
  label,
  code,
  redeemedAt,
  helper,
  expired,
}: {
  label: string;
  code: string;
  redeemedAt: string | null;
  helper: string;
  expired?: boolean;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="sr-card p-5">
      <p className="text-sm text-cream/50 mb-1">{label}</p>
      <p className="font-display text-2xl tracking-widest text-cream mb-2">{code}</p>
      {redeemedAt ? (
        <p className="text-sm text-cream/50">Ya se canjeó en el local.</p>
      ) : expired ? (
        <p className="text-sm text-cream/50">Este código ya venció.</p>
      ) : (
        <>
          <p className="text-sm text-cream/80 mb-3">{helper}</p>
          <button
            type="button"
            onClick={copy}
            className="text-sm rounded-full border border-[var(--border)] px-4 py-1.5 text-cream hover:border-[var(--gold)]"
          >
            {copied ? "Copiado" : "Copiar código"}
          </button>
        </>
      )}
    </div>
  );
}
