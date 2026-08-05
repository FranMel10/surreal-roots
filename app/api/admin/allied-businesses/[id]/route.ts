import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { uploadAlliedLogo } from "@/lib/storage";
import { slugify, uniqueSlug } from "@/lib/allied/slug";

const fieldsSchema = z.object({
  name: z.string().trim().min(1),
  category: z.string().trim().optional(),
  description: z.string().trim().optional(),
  address: z.string().trim().optional(),
  contactPhone: z.string().trim().optional(),
  contactWhatsapp: z.string().trim().optional(),
  instagramUrl: z.string().trim().optional(),
  referralCode: z.string().trim().optional(),
  sortOrder: z.coerce.number().int(),
  isActive: z.enum(["true", "false"]),
});

function normalizeReferralCode(input: string): string {
  return slugify(input).replace(/-/g, "").toUpperCase().slice(0, 20);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const formData = await req.formData();

  const parsed = fieldsSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    description: formData.get("description"),
    address: formData.get("address"),
    contactPhone: formData.get("contactPhone"),
    contactWhatsapp: formData.get("contactWhatsapp"),
    instagramUrl: formData.get("instagramUrl"),
    referralCode: formData.get("referralCode"),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: current } = await supabase
    .from("allied_businesses")
    .select("name, slug")
    .eq("id", params.id)
    .maybeSingle();

  if (!current) {
    return NextResponse.json({ error: "El negocio no existe" }, { status: 404 });
  }

  const update: Record<string, unknown> = {
    name: parsed.data.name,
    category: parsed.data.category || null,
    description: parsed.data.description || null,
    address: parsed.data.address || null,
    contact_phone: parsed.data.contactPhone || null,
    contact_whatsapp: parsed.data.contactWhatsapp || null,
    instagram_url: parsed.data.instagramUrl || null,
    referral_code: normalizeReferralCode(parsed.data.referralCode || parsed.data.name) || null,
    sort_order: parsed.data.sortOrder,
    is_active: parsed.data.isActive === "true",
  };

  // El slug solo se recalcula si cambió el nombre: si no, cualquier link ya
  // compartido de /aliados/[slug] seguiría funcionando.
  if (parsed.data.name !== current.name) {
    update.slug = await uniqueSlug(supabase, parsed.data.name, params.id);
  }

  // Igual que en productos: solo reemplaza el logo si mandaron archivo nuevo.
  const logo = formData.get("logo");
  if (logo instanceof File && logo.size > 0) {
    try {
      update.logo_url = await uploadAlliedLogo(supabase, logo);
    } catch (err) {
      return NextResponse.json({ error: (err as Error).message }, { status: 400 });
    }
  }

  const { error } = await supabase.from("allied_businesses").update(update).eq("id", params.id);

  if (error) {
    if (error.code === "23505") {
      return NextResponse.json(
        { error: `El código de referido "${update.referral_code}" ya lo usa otro negocio` },
        { status: 409 }
      );
    }

    console.error(`No se pudo actualizar el negocio aliado ${params.id}:`, error);
    return NextResponse.json({ error: "No se pudo actualizar el negocio" }, { status: 500 });
  }

  return NextResponse.json({ id: params.id });
}
