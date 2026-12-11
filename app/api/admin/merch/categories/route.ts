import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const categorySchema = z.object({
  name: z.string().trim().min(1).max(60),
  slug: z.string().trim().min(1).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(240).nullable().optional(),
  isActive: z.boolean(),
  displayOrder: z.number().int().min(0).max(999),
});

export async function POST(req: NextRequest) {
  const parsed = categorySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisá la categoría." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("merch_categories")
    .insert({
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description || null,
      is_active: parsed.data.isActive,
      display_order: parsed.data.displayOrder,
    })
    .select("id")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "No se pudo crear la categoría." }, { status: 400 });
  }
  return NextResponse.json({ id: data.id });
}

export async function PATCH(req: NextRequest) {
  const body = z
    .object({ id: z.string().uuid() })
    .and(categorySchema)
    .safeParse(await req.json());
  if (!body.success) {
    return NextResponse.json({ error: "Revisá la categoría." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { error } = await supabase
    .from("merch_categories")
    .update({
      name: body.data.name,
      slug: body.data.slug,
      description: body.data.description || null,
      is_active: body.data.isActive,
      display_order: body.data.displayOrder,
    })
    .eq("id", body.data.id);

  if (error) return NextResponse.json({ error: "No se pudo guardar la categoría." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
