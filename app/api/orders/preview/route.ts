import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { priceCart } from "@/lib/orders/priceCart";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive().max(24),
      })
    )
    .min(1)
    .max(30),
  applyCashback: z.boolean().optional(),
  voucherCode: z.string().trim().max(24).nullable().optional(),
});

export async function POST(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "Sesión inválida" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Carrito inválido" }, { status: 400 });
  }

  const priced = await priceCart(createServiceClient(), {
    customerId,
    items: parsed.data.items,
    applyCashback: parsed.data.applyCashback ?? false,
    voucherCode: parsed.data.voucherCode,
  });

  if (!priced.ok) {
    return NextResponse.json({ error: priced.error }, { status: priced.status });
  }

  return NextResponse.json(priced.priced);
}
