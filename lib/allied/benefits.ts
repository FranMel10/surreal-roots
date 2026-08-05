import type { AlliedBenefit, BenefitRedemption, RedemptionStatus } from "./types";

// Helpers puros de vigencia y formato. Sin imports de Node a propósito: este
// módulo lo usa BenefitList, que es "use client" — la generación de códigos
// (que sí necesita crypto) vive en ./codes.ts.

// El Salvador es UTC-6 todo el año (sin horario de verano) y Vercel corre en
// UTC: sin este ajuste, un beneficio que vence "hoy" dejaría de mostrarse 6
// horas antes de la medianoche local. en-CA formatea como YYYY-MM-DD, que es
// justo cómo Postgres devuelve las columnas date.
export function todayInElSalvador(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/El_Salvador" }).format(new Date());
}

// Mismo criterio de vigencia en la ficha pública y al reclamar, para que no
// se pueda reclamar algo que la página ya no muestra. Las fechas son strings
// YYYY-MM-DD, que se comparan bien lexicográficamente.
export function isBenefitCurrentlyValid(
  benefit: Pick<AlliedBenefit, "is_active" | "starts_on" | "ends_on">,
  today: string = todayInElSalvador()
): boolean {
  if (!benefit.is_active) return false;
  if (benefit.starts_on && benefit.starts_on > today) return false;
  if (benefit.ends_on && benefit.ends_on < today) return false;
  return true;
}

export function redemptionStatus(
  redemption: Pick<BenefitRedemption, "expires_at" | "redeemed_at">,
  now: Date = new Date()
): RedemptionStatus {
  if (redemption.redeemed_at) return "used";
  if (new Date(redemption.expires_at) <= now) return "expired";
  return "active";
}

export function formatBenefitValidity(benefit: Pick<AlliedBenefit, "starts_on" | "ends_on">): string | null {
  // Mediodía para que el parseo local no corra la fecha un día atrás.
  const fmt = (date: string) =>
    new Date(`${date}T12:00:00`).toLocaleDateString("es-SV", { day: "numeric", month: "short" });

  if (benefit.starts_on && benefit.ends_on) return `Del ${fmt(benefit.starts_on)} al ${fmt(benefit.ends_on)}`;
  if (benefit.ends_on) return `Válido hasta el ${fmt(benefit.ends_on)}`;
  if (benefit.starts_on) return `Desde el ${fmt(benefit.starts_on)}`;
  return null; // sin vigencia definida = permanente, no mostramos nada
}
