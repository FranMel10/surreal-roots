import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  pointsCost: z.coerce.number().int().positive(),
  sortOrder: z.coerce.number().int(),
  isActive: z.boolean(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { error } = await supabase
    .from("rewards")
    .update({
      title: parsed.data.title,
      description: parsed.data.description || null,
      points_cost: parsed.data.pointsCost,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive,
    })
    .eq("id", params.id);

  if (error) {
    console.error(`No se pudo actualizar la recompensa ${params.id}:`, error);
    return NextResponse.json({ error: "No se pudo guardar la recompensa" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}