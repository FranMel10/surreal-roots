import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { generateRedemptionCode } from "@/lib/allied/codes";
import { isRateLimited } from "@/lib/security/rateLimit";

const bodySchema = z.object({
  rewardId: z.string().uuid(),
});

// Reintentamos con un código nuevo si hay colisión (código ya usado por otro
// canje) -- con 32^5 combinaciones posibles es rarísimo, pero barato de
// cubrir. Como redeem_reward es atómica, un intento fallido no deja puntos
// restados sin canje: se revierte todo y probamos de nuevo limpio.
const MAX_CODE_ATTEMPTS = 5;

export async function POST(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "Sesión inválida, volvé a entrar con tu correo" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Recompensa inválida" }, { status: 400 });
  }

  const supabase = createServiceClient();
  if (await isRateLimited(supabase, `redeem:${customerId}`, 10, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Demasiados canjes seguidos. Esperá un momento." }, { status: 429 });
  }

  for (let attempt = 0; attempt < MAX_CODE_ATTEMPTS; attempt++) {
    const code = generateRedemptionCode();
const { data, error } = (await supabase
      .rpc("redeem_reward", {
        p_customer_id: customerId,
        p_reward_id: parsed.data.rewardId,
        p_code: code,
      })
      .maybeSingle()) as {
      data: { redemption_id: string; points_spent: number; balance_after: number } | null;
      error: { code?: string; message: string } | null;
    };

    if (!error && data) {
      return NextResponse.json({
        code,
        pointsSpent: data.points_spent,
        newBalance: data.balance_after,
      });
    }

    if (error?.code === "23505") continue; // colisión de código, reintentar con uno nuevo

    if (error?.message.includes("reward_not_found")) {
      return NextResponse.json({ error: "Esta recompensa ya no existe" }, { status: 404 });
    }
    if (error?.message.includes("reward_inactive")) {
      return NextResponse.json({ error: "Esta recompensa ya no está disponible" }, { status: 400 });
    }
    if (error?.message.includes("insufficient_points")) {
      return NextResponse.json({ error: "No tenés suficientes puntos para este canje" }, { status: 400 });
    }

    console.error("No se pudo canjear la recompensa:", error);
    return NextResponse.json({ error: "No se pudo procesar el canje" }, { status: 500 });
  }

  return NextResponse.json({ error: "No se pudo generar un código único, intentá de nuevo" }, { status: 500 });
}