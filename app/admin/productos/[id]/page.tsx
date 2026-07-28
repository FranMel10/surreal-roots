import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function EditarProductoPage({ params }: { params: { id: string } }) {
  const supabase = createServiceClient();

  const [{ data: categories }, { data: product }] = await Promise.all([
    supabase.from("categories").select("id, name").order("sort_order"),
    supabase
      .from("products")
      .select("id, name, description, price, category_id, image_url, is_available")
      .eq("id", params.id)
      .single(),
  ]);

  if (!product) notFound();

  return (
    <div className="px-6 py-8 max-w-lg mx-auto">
      <h2 className="font-display text-2xl mb-6">Editar producto</h2>
      <ProductForm categories={categories ?? []} product={product} />
    </div>
  );
}
