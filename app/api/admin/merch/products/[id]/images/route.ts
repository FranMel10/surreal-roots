import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { uploadMerchImage } from "@/lib/storage";

async function syncPrimary(supabase: ReturnType<typeof createServiceClient>, productId: string) {
  const { data: images } = await supabase
    .from("merch_product_images")
    .select("id, image_url, is_primary, display_order")
    .eq("product_id", productId)
    .order("display_order");

  const list = images ?? [];
  const primary = list.find((image) => image.is_primary) ?? list[0];
  if (primary && !primary.is_primary) {
    await supabase.from("merch_product_images").update({ is_primary: true }).eq("id", primary.id);
  }
  await supabase.from("merch_products").update({ main_image: primary?.image_url ?? null }).eq("id", productId);
}

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const formData = await req.formData();
  const files = formData.getAll("images").filter((file): file is File => file instanceof File && file.size > 0);
  if (files.length === 0) {
    return NextResponse.json({ error: "Elegí al menos una imagen." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: product } = await supabase.from("merch_products").select("id, name").eq("id", params.id).maybeSingle();
  if (!product) return NextResponse.json({ error: "No encontramos el producto." }, { status: 404 });

  const { count } = await supabase
    .from("merch_product_images")
    .select("id", { count: "exact", head: true })
    .eq("product_id", params.id);
  let order = count ?? 0;
  const hasPrimary = (count ?? 0) > 0;

  try {
    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      const uploaded = await uploadMerchImage(supabase, file);
      const { error } = await supabase.from("merch_product_images").insert({
        product_id: params.id,
        image_url: uploaded.url,
        storage_path: uploaded.path,
        alt_text: product.name,
        display_order: order,
        is_primary: !hasPrimary && index === 0,
      });
      if (error) {
        return NextResponse.json({ error: "No se pudo guardar la imagen." }, { status: 500 });
      }
      order += 1;
    }
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }

  await syncPrimary(supabase, params.id);
  return NextResponse.json({ ok: true });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = (await req.json()) as { imageId?: string };
  if (!body.imageId) return NextResponse.json({ error: "Falta la imagen." }, { status: 400 });

  const supabase = createServiceClient();
  await supabase.from("merch_product_images").update({ is_primary: false }).eq("product_id", params.id);
  const { error } = await supabase
    .from("merch_product_images")
    .update({ is_primary: true })
    .eq("id", body.imageId)
    .eq("product_id", params.id);
  if (error) return NextResponse.json({ error: "No se pudo marcar la foto principal." }, { status: 400 });
  await syncPrimary(supabase, params.id);
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const imageId = req.nextUrl.searchParams.get("imageId");
  if (!imageId) return NextResponse.json({ error: "Falta la imagen." }, { status: 400 });

  const supabase = createServiceClient();
  const { data: image } = await supabase
    .from("merch_product_images")
    .select("id, storage_path")
    .eq("id", imageId)
    .eq("product_id", params.id)
    .maybeSingle();
  if (!image) return NextResponse.json({ error: "No encontramos la imagen." }, { status: 404 });

  if (image.storage_path) {
    await supabase.storage.from("merch-images").remove([image.storage_path]);
  }
  await supabase.from("merch_product_images").delete().eq("id", image.id);
  await syncPrimary(supabase, params.id);
  return NextResponse.json({ ok: true });
}
