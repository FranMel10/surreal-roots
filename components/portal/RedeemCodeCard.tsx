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
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 mb-6">
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-1">{label}</p>
      <p className="font-display text-2xl tracking-widest mb-2">{code}</p>
      {redeemedAt ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Ya se canjeó en el local.</p>
      ) : expired ? (
        <p className="text-sm text-espresso-400 dark:text-espresso-100">Este código ya venció.</p>
      ) : (
        <>
          <p className="text-sm mb-3">{helper}</p>
          <button
            type="button"
            onClick={copy}
            className="text-sm rounded-sm border border-[var(--border)] px-3 py-1.5 hover:border-clay"
          >
            {copied ? "Copiado" : "Copiar código"}
          </button>
        </>
      )}
    </div>
  );
}
