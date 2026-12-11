import { createServiceClient } from "@/lib/supabase/server";
import { MerchAdminNav } from "@/components/admin/MerchAdminNav";
import { MerchProductForm, type MerchFormValue } from "@/components/admin/MerchProductForm";

const empty: MerchFormValue = {
  name: "",
  slug: "",
  description: "",
  price: "",
  compareAtPrice: "",
  categoryId: "",
  status: "draft",
  isFeatured: false,
  isLimitedEdition: false,
  badge: "",
  sku: "",
  hasVariants: false,
  stockQuantity: "0",
  optionDefinitions: [
    { name: "Size", values: "" },
  ],
  variants: [],
};

export default async function NewMerchProductPage() {
  const supabase = createServiceClient();
  const { data: categories } = await supabase.from("merch_categories").select("id, name").order("display_order");

  return (
    <div className="px-4 py-5 sm:px-6 max-w-3xl mx-auto">
      <h2 className="font-display text-3xl mb-4">Nuevo producto</h2>
      <MerchAdminNav />
      <MerchProductForm initial={empty} categories={categories ?? []} />
      <p className="mt-4 text-sm text-espresso-400">Las fotos se suben después de guardar, en la ficha del producto.</p>
    </div>
  );
}
