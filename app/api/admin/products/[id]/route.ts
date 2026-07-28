import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { uploadProductImage } from "@/lib/storage";

const fieldsSchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().trim().optional(),
  price: z.coerce.number().positive(),
  categoryId: z.string().uuid(),
  isAvailable: z.enum(["true", "false"]),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const formData = await req.formData();

  const parsed = fieldsSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    price: formData.get("price"),
    categoryId: formData.get("categoryId"),
    isAvailable: formData.get("isAvailable"),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const update: Record<string, unknown> = {
    name: parsed.data.name,
    description: parsed.data.description || null,
    price: parsed.data.price,
    category_id: parsed.data.categoryId,
    is_available: parsed.data.isAvailable === "true",
  };

  // Solo reemplaza la imagen si mandaron un archivo nuevo — si no, se
  // conserva la image_url que ya tenía el producto.
  const image = formData.get("image");
  if (image instanceof File && image.size > 0) {
    try {
      update.image_url = await uploadProductImage(supabase, image);
    } catch (err) {
      return NextResponse.json({ error: (err as Error).message }, { status: 400 });
    }
  }

  const { error } = await supabase.from("products").update(update).eq("id", params.id);

  if (error) {
    return NextResponse.json({ error: "No se pudo actualizar el producto" }, { status: 500 });
  }

  return NextResponse.json({ id: params.id });
}
