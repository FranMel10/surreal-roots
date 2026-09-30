import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export const LEVELS = [
  {
    id: "explorador",
    name: "Explorador",
    min: 1000,
    perk: "Mil puntos vividos. Ya no sos visita: sos de la casa.",
  },
  {
    id: "catador",
    name: "Catador",
    min: 5000,
    perk: "Cinco mil puntos. El paladar ya distingue lote, tueste y ritual.",
  },
  {
    id: "barista",
    name: "Barista",
    min: 30000,
    perk: "Treinta mil. Pedidos, puntos y cashback ya son oficio.",
  },
  {
    id: "maestro",
    name: "Maestro",
    min: 50000,
    perk: "Cincuenta mil. El rango se ve en el portal; el 1% de cashback no cambia.",
  },
  {
    id: "leyenda",
    name: "Leyenda",
    min: 100000,
    perk: "Cien mil. Lo que sigue es giro a giro y café.",
  },
] as const;

const START = {
  id: "inicio",
  name: "Inicio",
  min: 0,
  perk: "Juntá 1.000 puntos Surreal para Explorador.",
} as const;

export type LevelDef = (typeof LEVELS)[number] | typeof START;

export type LevelProgress = {
  current: LevelDef;
  next: (typeof LEVELS)[number] | null;
  lifetimePoints: number;
  pointsToNext: number;
  percent: number;
};

export function resolveLevel(lifetimePoints: number): LevelProgress {
  const pts = Math.max(0, Math.floor(lifetimePoints));
  let current: LevelDef = START;
  for (const level of LEVELS) {
    if (pts >= level.min) current = level;
  }
  const next =
    current.id === "inicio"
      ? LEVELS[0]
      : (LEVELS[LEVELS.findIndex((level) => level.id === current.id) + 1] ?? null);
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
