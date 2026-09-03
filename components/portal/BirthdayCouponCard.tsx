"use client";

import { RedeemCodeCard } from "@/components/portal/RedeemCodeCard";

export function BirthdayCouponCard({
  code,
  redeemedAt,
  expired,
}: {
  code: string;
  redeemedAt: string | null;
  expired?: boolean;
}) {
  return (
    <RedeemCodeCard
      label="Cupón de cumpleaños"
      code={code}
      redeemedAt={redeemedAt}
      expired={expired}
      helper="Muestra o café de cumple, un uso. Siete días para pasarlo en caja. No es el café de feria ni cashback."
    />
  );
}
