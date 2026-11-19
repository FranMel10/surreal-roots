import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/staff/session";

const bodySchema = z.object({
  lines: z
    .array(
      z.object({
        itemId: z.string().uuid(),
        quantity: z.number().min(0).max(100000),
      })
    )
    .min(1)
    .max(30),
  note: z.string().trim().max(200).optional(),
});

export async function POST(req: NextRequest) {
  const auth = await requireStaff(["admin", "inventory"]);
  if (auth.response) return auth.response;
  if (!auth.session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisá las cantidades. Las bolsas van en números enteros." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase.rpc("apply_inventory_count", {
    p_lines: parsed.data.lines.map((line) => ({
      item_id: line.itemId,
      quantity: line.quantity,
    })),
    p_note: parsed.data.note ?? null,
    p_staff_id: auth.session.id,
    p_staff_name: auth.session.name,
  });

  if (error) {
    const message = error.message ?? "";
    if (message.includes("units_must_be_whole")) {
      return NextResponse.json({ error: "Las bolsas se anotan en unidades enteras." }, { status: 400 });
    }
    if (message.includes("quantity_invalid")) {
      return NextResponse.json({ error: "La cantidad no puede ser negativa." }, { status: 400 });
    }
    return NextResponse.json({ error: "No se pudo guardar el conteo" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, changed: data ?? 0 });
}
