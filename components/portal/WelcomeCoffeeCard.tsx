"use client";

import { RedeemCodeCard } from "@/components/portal/RedeemCodeCard";

export function WelcomeCoffeeCard({
  code,
  redeemedAt,
}: {
  code: string;
  redeemedAt: string | null;
}) {
  return (
    <RedeemCodeCard
      label="Café de feria"
      code={code}
      redeemedAt={redeemedAt}
      helper="Mostralo en caja para un café gratis. Un uso. No es descuento de libra ni cashback."
    />
  );
}
