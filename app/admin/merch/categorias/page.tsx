import { createServiceClient } from "@/lib/supabase/server";
import { MerchAdminNav } from "@/components/admin/MerchAdminNav";
import { MerchCategoryEditor } from "@/components/admin/MerchCategoryEditor";

export default async function MerchCategoriesPage() {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("merch_categories")
    .select("id, name, slug, description, is_active, display_order")
    .order("display_order");

  return (
    <div className="px-4 py-5 sm:px-6 max-w-3xl mx-auto">
      <h2 className="font-display text-3xl mb-2">Categorías</h2>
      <p className="mb-4 text-sm text-espresso-400">La tienda solo muestra categorías que tienen productos activos.</p>
      <MerchAdminNav />
      <MerchCategoryEditor categories={data ?? []} />
    </div>
  );
}
