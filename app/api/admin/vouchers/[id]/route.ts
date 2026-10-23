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

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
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
  const { data: existing } = await supabase
    .from("discount_vouchers")
    .select("uses_count")
    .eq("id", params.id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "No encontramos ese voucher" }, { status: 404 });
  }

  if (parsed.data.maxUses != null && parsed.data.maxUses < existing.uses_count) {
    return NextResponse.json(
      { error: "El límite no puede ser menor que los usos que ya tiene" },
      { status: 400 }
    );
  }

  const { error } = await supabase
    .from("discount_vouchers")
    .update({
      name: parsed.data.name,
      code,
      amount: Math.round(parsed.data.amount * 100) / 100,
      per_libra: parsed.data.perLibra,
      max_uses: parsed.data.maxUses ?? null,
      active: parsed.data.active,
    })
    .eq("id", params.id);

  if (error?.code === "23505") {
    return NextResponse.json({ error: "Ese código ya existe" }, { status: 409 });
  }

  if (error) {
    console.error(`No se pudo actualizar el voucher ${params.id}:`, error);
    return NextResponse.json({ error: "No se pudo guardar el voucher" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
