import { createServiceClient } from "@/lib/supabase/server";
import { CategoriesEditor } from "@/components/admin/CategoriesEditor";

export default async function AdminCategoriasPage() {
  const supabase = createServiceClient();
  const { data: categories } = await supabase.from("categories").select("id, name, sort_order").order("sort_order");

  return (
    <div className="px-6 py-8 max-w-lg mx-auto">
      <h2 className="font-display text-2xl mb-6">Categorías</h2>
      <CategoriesEditor categories={categories ?? []} />
    </div>
  );
}
