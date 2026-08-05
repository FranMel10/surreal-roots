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

// El código va en una URL que el aliado comparte, así que se normaliza igual
// que el slug pero en mayúsculas y sin guiones: FERNANDOSCAKES.
function normalizeReferralCode(input: string): string {
  return slugify(input).replace(/-/g, "").toUpperCase().slice(0, 20);
}

export async function POST(req: NextRequest) {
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

  let logoUrl: string | null = null;
  const logo = formData.get("logo");
  if (logo instanceof File && logo.size > 0) {
    try {
      logoUrl = await uploadAlliedLogo(supabase, logo);
    } catch (err) {
      return NextResponse.json({ error: (err as Error).message }, { status: 400 });
    }
  }

  const referralCode = normalizeReferralCode(parsed.data.referralCode || parsed.data.name);

  const { data: business, error } = await supabase
    .from("allied_businesses")
    .insert({
      name: parsed.data.name,
      slug: await uniqueSlug(supabase, parsed.data.name),
      category: parsed.data.category || null,
      description: parsed.data.description || null,
      address: parsed.data.address || null,
      contact_phone: parsed.data.contactPhone || null,
      contact_whatsapp: parsed.data.contactWhatsapp || null,
      instagram_url: parsed.data.instagramUrl || null,
      referral_code: referralCode || null,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive === "true",
      logo_url: logoUrl,
    })
    .select("id")
    .single();

  if (error || !business) {
    // referral_code es unique: el caso más probable de error acá es que dos
    // negocios terminen con el mismo código, y el admin necesita saberlo
    // para elegir otro en vez de ver "error genérico".
    if (error?.code === "23505") {
      return NextResponse.json(
        { error: `El código de referido "${referralCode}" ya lo usa otro negocio` },
        { status: 409 }
      );
    }

    console.error("No se pudo crear el negocio aliado:", error);
    return NextResponse.json({ error: "No se pudo crear el negocio" }, { status: 500 });
  }

  return NextResponse.json({ id: business.id });
}
