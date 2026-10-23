import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { normalizeVoucherCode } from "@/lib/orders/vouchers";

const bodySchema = z.object({
  name: z.string().trim().min(1).max(80),
  code: z.string().trim().min(1).max(24),
  amount: z.coerce.number().gt(0).max(100),
  perLibra: z.boolean(),
  maxUses: z.number().int().min(1).max(100000).nullable().optional(),
  active: z.boolean(),
});

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const code = normalizeVoucherCode(parsed.data.code);
  if (!code) {
    return NextResponse.json(
      { error: "El código usa de 3 a 24 letras, números o guiones" },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("discount_vouchers")
    .insert({
      name: parsed.data.name,
      code,
      amount: Math.round(parsed.data.amount * 100) / 100,
      per_libra: parsed.data.perLibra,
      max_uses: parsed.data.maxUses ?? null,
      active: parsed.data.active,
    })
    .select("id")
    .single();

  if (error?.code === "23505") {
    return NextResponse.json({ error: "Ese código ya existe" }, { status: 409 });
  }

  if (error || !data) {
    console.error("No se pudo crear el voucher:", error);
    return NextResponse.json({ error: "No se pudo crear el voucher" }, { status: 500 });
  }

  return NextResponse.json({ id: data.id });
}
