import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  name: z.string().trim().min(1),
  ratePercent: z.coerce.number().min(0).max(100),
  dayOfWeek: z.coerce.number().int().min(0).max(6).nullable().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  minPurchaseAmount: z.coerce.number().min(0).optional(),
  active: z.boolean(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("cashback_rules")
    .update({
      name: parsed.data.name,
      rate_percent: parsed.data.ratePercent,
      day_of_week: parsed.data.dayOfWeek ?? null,
      start_date: parsed.data.startDate || null,
      end_date: parsed.data.endDate || null,
      min_purchase_amount: parsed.data.minPurchaseAmount ?? 0,
      active: parsed.data.active,
    })
    .eq("id", params.id);

  if (error) {
    console.error(`No se pudo actualizar la regla ${params.id}:`, error);
    return NextResponse.json({ error: "No se pudo guardar la regla" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
