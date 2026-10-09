import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { uploadRewardImage } from "@/lib/storage";
import { parsePromoUrl } from "@/lib/rewards/promo";

const fieldsSchema = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().optional(),
  pointsCost: z.coerce.number().int().positive(),
  sortOrder: z.coerce.number().int(),
  isActive: z.enum(["true", "false"]),
  promoUrl: z.string().optional(),
  promoLabel: z.string().optional(),
});

async function uploadIfPresent(
  supabase: ReturnType<typeof createServiceClient>,
  formData: FormData,
  key: string
) {
  const image = formData.get(key);
  if (!(image instanceof File) || image.size <= 0) return undefined;
  return uploadRewardImage(supabase, image);
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const formData = await req.formData();

  const parsed = fieldsSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    pointsCost: formData.get("pointsCost"),
    sortOrder: formData.get("sortOrder"),
    isActive: formData.get("isActive"),
    promoUrl: formData.get("promoUrl") ?? "",
    promoLabel: formData.get("promoLabel") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const promoRaw = parsed.data.promoUrl?.trim() ?? "";
  const promoUrl = parsePromoUrl(promoRaw);
  if (promoRaw && !promoUrl) {
    return NextResponse.json(
      { error: "El enlace tiene que ser una ruta de la app (/menu) o un https://" },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();

  const update: Record<string, unknown> = {
    title: parsed.data.title,
    description: parsed.data.description || null,
    points_cost: parsed.data.pointsCost,
    sort_order: parsed.data.sortOrder,
    is_active: parsed.data.isActive === "true",
    promo_url: promoUrl,
    promo_label: parsed.data.promoLabel?.trim() || null,
  };

  try {
    const imageUrl = await uploadIfPresent(supabase, formData, "image");
    if (imageUrl) update.image_url = imageUrl;
    const promoImageUrl = await uploadIfPresent(supabase, formData, "promoImage");
    if (promoImageUrl) update.promo_image_url = promoImageUrl;
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  const { error } = await supabase.from("rewards").update(update).eq("id", params.id);

  if (error) {
    console.error(`No se pudo actualizar la recompensa ${params.id}:`, error);
    return NextResponse.json({ error: "No se pudo guardar la recompensa" }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
