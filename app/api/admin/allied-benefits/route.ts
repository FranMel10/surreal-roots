import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const bodySchema = z.object({
  businessId: z.string().uuid(),
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  startsOn: z.string().date().nullish(),
  endsOn: z.string().date().nullish(),
});

export async function POST(req: NextRequest) {
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  if (parsed.data.startsOn && parsed.data.endsOn && parsed.data.startsOn > parsed.data.endsOn) {
    return NextResponse.json({ error: "La fecha de inicio no puede ser posterior a la de fin" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: benefit, error } = await supabase
    .from("allied_benefits")
    .insert({
      business_id: parsed.data.businessId,
      title: parsed.data.title,
      description: parsed.data.description || null,
      starts_on: parsed.data.startsOn ?? null,
      ends_on: parsed.data.endsOn ?? null,
    })
    .select("id")
    .single();

  if (error || !benefit) {
    console.error("No se pudo crear el beneficio:", error);
    return NextResponse.json({ error: "No se pudo crear el beneficio" }, { status: 500 });
  }

  return NextResponse.json({ id: benefit.id });
}
