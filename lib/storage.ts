import { createServiceClient } from "@/lib/supabase/server";

const PRODUCT_IMAGES_BUCKET = "product-images";
const ALLIED_LOGOS_BUCKET = "allied-logos";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5MB

// Subida genérica a un bucket público. Las validaciones (tipo y peso) viven
// acá y no en el form: el form es "use client" y cualquiera puede postear a
// la API directo.
async function uploadImage(
  supabase: ReturnType<typeof createServiceClient>,
  file: File,
  bucket: string
): Promise<{ url: string; path: string }> {
  if (!file.type.startsWith("image/")) {
    throw new Error("El archivo debe ser una imagen");
  }
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("La imagen no puede pesar más de 5MB");
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
  const path = `${Date.now()}-${safeName}`;

  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });

  if (error) {
    throw new Error(`No se pudo subir la imagen: ${error.message}`);
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return { url: data.publicUrl, path };
}

export async function uploadProductImage(
  supabase: ReturnType<typeof createServiceClient>,
  file: File
): Promise<string> {
  const uploaded = await uploadImage(supabase, file, PRODUCT_IMAGES_BUCKET);
  return uploaded.url;
}

export async function uploadAlliedLogo(
  supabase: ReturnType<typeof createServiceClient>,
  file: File
): Promise<string> {
  const uploaded = await uploadImage(supabase, file, ALLIED_LOGOS_BUCKET);
  return uploaded.url;
}

export async function uploadRewardImage(
  supabase: ReturnType<typeof createServiceClient>,
  file: File
): Promise<string> {
  const uploaded = await uploadImage(supabase, file, PRODUCT_IMAGES_BUCKET);
  return uploaded.url;
}

const MERCH_IMAGES_BUCKET = "merch-images";

export async function uploadMerchImage(
  supabase: ReturnType<typeof createServiceClient>,
  file: File
): Promise<{ url: string; path: string }> {
  return uploadImage(supabase, file, MERCH_IMAGES_BUCKET);
}
