import { generateRedemptionCode } from "@/lib/allied/codes";
import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export const JACKPOT_EVERY = 5000;
export const JACKPOT_CASHBACK = 2;
export const POINTS_BURST_EVERY = 40;
export const POINTS_BURST = 1000;
const COOLDOWN_MS = 24 * 60 * 60 * 1000;

export type RouletteFact = {
  id: string;
  category: string;
  title: string;
  body: string;
};

export type RouletteView = {
  canSpin: boolean;
  nextAt: string | null;
  last: RouletteResult | null;
};

export type RouletteResult = {
  outcome: "points" | "story" | "cashback" | "coffee" | "discount";
  pointsAwarded: number;
  cashbackAwarded: number;
  prizeCode: string | null;
  prizeKind: "coffee" | "discount" | null;
  fact: RouletteFact | null;
  storyLine: string | null;
};

type ClaimOk = { ok: true; spin_id: string; global_index: number };
type ClaimWait = { ok: false; next_at: string };

function pickPoints(): number {
  const roll = Math.random();
  if (roll < 0.55) return 25;
  if (roll < 0.75) return 50;
  if (roll < 0.88) return 75;
  if (roll < 0.96) return 100;
  return 200;
}

function jackpotKind(globalIndex: number): "cashback" | "coffee" | "discount" {
  const n = Math.floor(globalIndex / JACKPOT_EVERY);
  if (n % 3 === 1) return "coffee";
  if (n % 3 === 2) return "discount";
  return "cashback";
}

function isJackpot(globalIndex: number) {
  return globalIndex > 0 && globalIndex % JACKPOT_EVERY === 0;
}

function isPointsBurst(globalIndex: number) {
  return globalIndex > 0 && globalIndex % POINTS_BURST_EVERY === 0 && !isJackpot(globalIndex);
}

function parseClaim(data: unknown): ClaimOk | ClaimWait | null {
  let row: unknown = data;
  if (typeof row === "string") {
    try {
      row = JSON.parse(row);
    } catch {
      return null;
    }
  }
  if (!row || typeof row !== "object") return null;
  const obj = row as Record<string, unknown>;
  if (obj.ok === true && typeof obj.spin_id === "string") {
    const idx = Number(obj.global_index);
    if (!Number.isFinite(idx)) return null;
    return { ok: true, spin_id: obj.spin_id, global_index: idx };
  }
  if (obj.ok === false && obj.next_at != null) {
    return { ok: false, next_at: String(obj.next_at) };
  }
  return null;
}

export async function getRouletteView(
  supabase: ServiceClient,
  customerId: string
): Promise<RouletteView> {
  const { data: last, error } = await supabase
    .from("roulette_spins")
    .select(
      "outcome, points_awarded, cashback_awarded, prize_code, created_at, fact_id, surreal_facts (id, category, title, body)"
    )
    .eq("customer_id", customerId)
    .neq("outcome", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    if (error.code !== "PGRST205") {
      console.error("No se pudo leer la ruleta:", error);
    }
    return { canSpin: true, nextAt: null, last: null };
  }

  const nextAt =
    last?.created_at && new Date(last.created_at).getTime() + COOLDOWN_MS > Date.now()
      ? new Date(new Date(last.created_at).getTime() + COOLDOWN_MS).toISOString()
      : null;

  return {
    canSpin: !nextAt,
    nextAt,
    last: last ? spinRowToResult(last) : null,
  };
}

function embeddedFact(value: unknown): RouletteFact | null {
  if (!value) return null;
  const row = Array.isArray(value) ? value[0] : value;
  if (!row || typeof row !== "object") return null;
  const f = row as { id: string; category: string; title: string; body: string };
  if (!f.id) return null;
  return { id: f.id, category: f.category, title: f.title, body: f.body };
}

function spinRowToResult(row: {
  outcome: string;
  points_awarded: number;
  cashback_awarded: number;
  prize_code: string | null;
  fact_id: string | null;
  surreal_facts?: unknown;
}): RouletteResult | null {
  if (row.outcome === "pending") return null;
  const fact = embeddedFact(row.surreal_facts);
  const outcome = row.outcome as RouletteResult["outcome"];
  return {
    outcome,
    pointsAwarded: Number(row.points_awarded ?? 0),
    cashbackAwarded: Number(row.cashback_awarded ?? 0),
    prizeCode: row.prize_code,
    prizeKind: outcome === "coffee" || outcome === "discount" ? outcome : null,
    fact,
    storyLine: outcome === "story" ? "Hoy el universo no te dio puntos... te dio una historia." : null,
  };
}

async function pickFact(supabase: ServiceClient, customerId: string): Promise<RouletteFact | null> {
  const library = await supabase
    .from("surreal_facts")
    .select("id, category, title, body")
    .gte("sort_order", 100)
    .order("sort_order");

  let facts = library.data;
  if (!facts?.length) {
    const all = await supabase.from("surreal_facts").select("id, category, title, body").order("sort_order");
    facts = all.data;
  }

  if (!facts?.length) return null;

  const { data: seen } = await supabase
    .from("customer_discoveries")
    .select("fact_id")
    .eq("customer_id", customerId);

  const seenIds = new Set((seen ?? []).map((s) => s.fact_id));
  const unseen = facts.filter((f) => !seenIds.has(f.id));
  const pool = unseen.length > 0 ? unseen : facts;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}

export async function spinRoulette(
  supabase: ServiceClient,
  customerId: string
): Promise<{ ok: true; result: RouletteResult } | { ok: false; error: string; nextAt?: string; status: number }> {
  const { data, error } = await supabase.rpc("claim_roulette_spin", { p_customer_id: customerId });
  if (error) {
    if (error.code === "PGRST202" || error.code === "PGRST205") {
      return { ok: false, error: "La ruleta todavía no está en la base. Hay que correr la migración.", status: 503 };
    }
    console.error("claim_roulette_spin:", error);
    return { ok: false, error: "No se pudo girar ahora", status: 500 };
  }

  const claim = parseClaim(data);
  if (!claim) {
    return { ok: false, error: "No se pudo girar ahora", status: 500 };
  }
  if (!claim.ok) {
    return { ok: false, error: "Todavía no toca. Volvé en 24 horas.", nextAt: claim.next_at, status: 429 };
  }

  const result = await resolveSpin(supabase, customerId, claim.spin_id, claim.global_index);
  if (!result) {
    return { ok: false, error: "La ruleta giró pero no se pudo anotar el premio", status: 500 };
  }
  return { ok: true, result };
}

async function resolveSpin(
  supabase: ServiceClient,
  customerId: string,
  spinId: string,
  globalIndex: number
): Promise<RouletteResult | null> {
  if (isPointsBurst(globalIndex)) {
    return awardRoulettePoints(supabase, customerId, spinId, POINTS_BURST);
  }

  if (isJackpot(globalIndex)) {
    const kind = jackpotKind(globalIndex);
    if (kind === "cashback") {
      const { data: newBalance, error } = await supabase.rpc("increment_cashback_balance", {
        p_customer_id: customerId,
        p_amount: JACKPOT_CASHBACK,
      });
      if (error) {
        console.error("Ruleta cashback:", error);
      }
      await supabase.from("cashback_transactions").insert({
        customer_id: customerId,
        type: "earn",
        amount: JACKPOT_CASHBACK,
        balance_after: Number(newBalance ?? 0),
      });
      await supabase
        .from("roulette_spins")
        .update({
          outcome: "cashback",
          cashback_awarded: JACKPOT_CASHBACK,
        })
        .eq("id", spinId);
      return {
        outcome: "cashback",
        pointsAwarded: 0,
        cashbackAwarded: JACKPOT_CASHBACK,
        prizeCode: null,
        prizeKind: null,
        fact: null,
        storyLine: null,
      };
    }

    const code = generateRedemptionCode();
    await supabase.from("roulette_prize_codes").insert({
      customer_id: customerId,
      spin_id: spinId,
      kind,
      code,
    });
    await supabase
      .from("roulette_spins")
      .update({ outcome: kind, prize_code: code })
      .eq("id", spinId);
    return {
      outcome: kind,
      pointsAwarded: 0,
      cashbackAwarded: 0,
      prizeCode: code,
      prizeKind: kind,
      fact: null,
      storyLine: null,
    };
  }

  // ~30% historia, el resto puntos chicos. Cada POINTS_BURST_EVERY giros
  // globales alguien se lleva POINTS_BURST. Los gordos (cashback/café/descuento)
  // solo salen cada JACKPOT_EVERY giros globales.
  if (Math.random() < 0.3) {
    const fact = await pickFact(supabase, customerId);
    if (fact) {
      await supabase.from("customer_discoveries").upsert(
        { customer_id: customerId, fact_id: fact.id },
        { onConflict: "customer_id,fact_id", ignoreDuplicates: true }
      );
      await supabase
        .from("roulette_spins")
        .update({ outcome: "story", fact_id: fact.id })
        .eq("id", spinId);
      return {
        outcome: "story",
        pointsAwarded: 0,
        cashbackAwarded: 0,
        prizeCode: null,
        prizeKind: null,
        fact,
        storyLine: "Hoy el universo no te dio puntos... te dio una historia.",
      };
    }
  }

  return awardRoulettePoints(supabase, customerId, spinId, pickPoints());
}

async function awardRoulettePoints(
  supabase: ServiceClient,
  customerId: string,
  spinId: string,
  points: number
): Promise<RouletteResult> {
  const { data: newBalance, error } = await supabase.rpc("increment_points_balance", {
    p_customer_id: customerId,
    p_amount: points,
  });
  if (error) {
    console.error("Ruleta puntos:", error);
  }
  await supabase.from("point_transactions").insert({
    customer_id: customerId,
    type: "earn",
    amount: points,
    balance_after: Number(newBalance ?? 0),
  });
  await supabase
    .from("roulette_spins")
    .update({ outcome: "points", points_awarded: points })
    .eq("id", spinId);

  return {
    outcome: "points",
    pointsAwarded: points,
    cashbackAwarded: 0,
    prizeCode: null,
    prizeKind: null,
    fact: null,
    storyLine: null,
  };
}
