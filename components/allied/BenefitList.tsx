"use client";

import { useState } from "react";
import Link from "next/link";
import { formatBenefitValidity } from "@/lib/allied/benefits";

type Benefit = {
  id: string;
  title: string;
  description: string | null;
  starts_on: string | null;
  ends_on: string | null;
};

type ClaimedCode = { code: string; expires_at: string };

type BenefitListProps = {
  benefits: Benefit[];
  initialCodes: Record<string, ClaimedCode>;
  isIdentified: boolean;
  businessName: string;
};

function formatExpiry(expiresAt: string): string {
  return new Date(expiresAt).toLocaleString("es-SV", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function BenefitList({ benefits, initialCodes, isIdentified, businessName }: BenefitListProps) {
  // Arranca con los códigos que el cliente ya tenía vivos, así volver a la
  // página muestra el mismo código en vez de parecer que se perdió.
  const [codes, setCodes] = useState<Record<string, ClaimedCode>>(initialCodes);
  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleClaim(benefitId: string) {
    setClaimingId(benefitId);
    setErrors((prev) => ({ ...prev, [benefitId]: "" }));

    const res = await fetch("/api/benefits/claim", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ benefitId }),
    });

    const data = await res.json().catch(() => ({}));
    setClaimingId(null);

    if (!res.ok) {
      setErrors((prev) => ({ ...prev, [benefitId]: data.error ?? "No se pudo reclamar el beneficio" }));
      return;
    }

    setCodes((prev) => ({ ...prev, [benefitId]: { code: data.code, expires_at: data.expiresAt } }));
  }

  if (benefits.length === 0) {
    return (
      <div className="rounded-[22px] border border-[var(--border)] bg-[var(--card)] p-6 text-center">
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          {businessName} todavía no tiene beneficios vigentes. Estamos trabajando en eso.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      {benefits.map((benefit) => {
        const claimed = codes[benefit.id];
        const validity = formatBenefitValidity(benefit);
        const error = errors[benefit.id];

        return (
          <div key={benefit.id} className="rounded-[22px] border border-[var(--border)] bg-[var(--card)] p-5">
            <p className="font-medium text-lg text-clay">{benefit.title}</p>

            {benefit.description && (
              <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-1">{benefit.description}</p>
            )}

            {validity && (
              <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-2">{validity}</p>
            )}

            {claimed ? (
              <div className="mt-4 rounded-sm border border-clay bg-espresso-50 dark:bg-espresso-700 p-4 text-center">
                <p className="text-xs uppercase tracking-widest text-espresso-400 dark:text-espresso-100 mb-2">
                  Mostrá este código en {businessName}
                </p>
                <p className="font-display text-3xl tracking-widest select-all">{claimed.code}</p>
                <p className="text-xs text-espresso-400 dark:text-espresso-100 mt-2">
                  Vence el {formatExpiry(claimed.expires_at)}
                </p>
              </div>
            ) : isIdentified ? (
              <button
                onClick={() => handleClaim(benefit.id)}
                disabled={claimingId === benefit.id}
                className="mt-4 w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-2.5 text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {claimingId === benefit.id ? "Generando código..." : "Reclamar beneficio"}
              </button>
            ) : (
              <Link
                href="/order"
                className="mt-4 block text-center rounded-md border border-[var(--border)] px-4 py-2.5 text-sm font-medium hover:border-clay transition-colors"
              >
                Verificá tu número para reclamar
              </Link>
            )}

            {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
          </div>
        );
      })}
    </div>
  );
}
