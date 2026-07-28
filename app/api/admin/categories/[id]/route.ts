import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  name: z.string().trim().min(1),
  sortOrder: z.number().int(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("categories")
    .update({ name: parsed.data.name, sort_order: parsed.data.sortOrder })
    .eq("id", params.id);

  if (error) {
    return NextResponse.json({ error: "No se pudo actualizar la categoría" }, { status: 500 });
  }

  return NextResponse.json({ id: params.id });
}
