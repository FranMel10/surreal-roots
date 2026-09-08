import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export const LEVELS = [
  {
    id: "explorador",
    name: "Explorador",
    min: 0,
    perk: "Arrancás acá. Café de feria al guardar nombre y cumpleaños — palanca aparte del 15% y del cashback.",
  },
  {
    id: "catador",
    name: "Catador",
    min: 50,
    perk: "Ya probaste de verdad. Las historias de la ruleta se quedan en tu biblioteca.",
  },
  {
    id: "barista",
    name: "Barista",
    min: 150,
    perk: "Sos de la casa: pedidos, puntos y cashback ya son rutina.",
  },
  {
    id: "maestro",
    name: "Maestro",
    min: 400,
    perk: "Recorriste el menú. El rango se ve en el portal; no cambia el % de cashback.",
  },
  {
    id: "leyenda",
    name: "Leyenda Surreal",
    min: 1000,
    perk: "El tope. Lo que sigue es giro a giro y café, no otro descuento automático.",
  },
] as const;

export type LevelId = (typeof LEVELS)[number]["id"];
export type LevelDef = (typeof LEVELS)[number];

export type LevelProgress = {
  current: LevelDef;
  next: LevelDef | null;
  lifetimePoints: number;
  pointsToNext: number;
  percent: number;
};

export function resolveLevel(lifetimePoints: number): LevelProgress {
  const pts = Math.max(0, Math.floor(lifetimePoints));
  let current: LevelDef = LEVELS[0];
  for (const level of LEVELS) {
    if (pts >= level.min) current = level;
  }
  const index = LEVELS.findIndex((level) => level.id === current.id);
  const next = LEVELS[index + 1] ?? null;
  const span = next ? next.min - current.min : 1;
  const into = pts - current.min;
  const percent = next ? Math.min(100, Math.round((into / span) * 100)) : 100;
  return {
    current,
    next,
    lifetimePoints: pts,
    pointsToNext: next ? Math.max(0, next.min - pts) : 0,
    percent,
  };
}

/** Puntos ganados en la vida (pagos + ruleta). El saldo actual puede ser menor por canjes. */
export async function loadLifetimePoints(supabase: ServiceClient, customerId: string): Promise<number> {
  const [{ data: earns }, { data: customer }] = await Promise.all([
    supabase.from("point_transactions").select("amount").eq("customer_id", customerId).eq("type", "earn"),
    supabase.from("customers").select("points_balance").eq("id", customerId).maybeSingle(),
  ]);

  const earned = (earns ?? []).reduce((sum, row) => sum + Number(row.amount ?? 0), 0);
  const balance = Number(customer?.points_balance ?? 0);
  return Math.max(earned, balance);
}
