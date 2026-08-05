import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  startsOn: z.string().date().nullish(),
  endsOn: z.string().date().nullish(),
  isActive: z.boolean(),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  if (parsed.data.startsOn && parsed.data.endsOn && parsed.data.startsOn > parsed.data.endsOn) {
    return NextResponse.json({ error: "La fecha de inicio no puede ser posterior a la de fin" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { error } = await supabase
    .from("allied_benefits")
    .update({
      title: parsed.data.title,
      description: parsed.data.description || null,
      starts_on: parsed.data.startsOn ?? null,
      ends_on: parsed.data.endsOn ?? null,
      is_active: parsed.data.isActive,
    })
    .eq("id", params.id);

  if (error) {
    console.error(`No se pudo actualizar el beneficio ${params.id}:`, error);
    return NextResponse.json({ error: "No se pudo actualizar el beneficio" }, { status: 500 });
  }

  return NextResponse.json({ id: params.id });
}
