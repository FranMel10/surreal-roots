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

export async function POST(req: NextRequest) {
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

  let imageUrl: string | null = null;
  let promoImageUrl: string | null = null;
  try {
    imageUrl = (await uploadIfPresent(supabase, formData, "image")) ?? null;
    promoImageUrl = (await uploadIfPresent(supabase, formData, "promoImage")) ?? null;
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  const { data: reward, error } = await supabase
    .from("rewards")
    .insert({
      title: parsed.data.title,
      description: parsed.data.description || null,
      points_cost: parsed.data.pointsCost,
      sort_order: parsed.data.sortOrder,
      is_active: parsed.data.isActive === "true",
      image_url: imageUrl,
      promo_image_url: promoImageUrl,
      promo_url: promoUrl,
      promo_label: parsed.data.promoLabel?.trim() || null,
    })
    .select("id")
    .single();

  if (error || !reward) {
    console.error("No se pudo crear la recompensa:", error);
    return NextResponse.json({ error: "No se pudo crear la recompensa" }, { status: 500 });
  }

  return NextResponse.json({ id: reward.id });
}
