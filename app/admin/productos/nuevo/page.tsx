import { createServiceClient } from "@/lib/supabase/server";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NuevoProductoPage() {
  const supabase = createServiceClient();
  const { data: categories } = await supabase.from("categories").select("id, name").order("sort_order");

  return (
    <div className="px-6 py-8 max-w-lg mx-auto">
      <h2 className="font-display text-2xl mb-6">Nuevo producto</h2>
      <ProductForm categories={categories ?? []} />
    </div>
  );
}
