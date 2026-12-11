import { notFound } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { MerchAdminNav } from "@/components/admin/MerchAdminNav";
import { MerchProductForm, type MerchFormValue } from "@/components/admin/MerchProductForm";
import { MerchImages } from "@/components/admin/MerchImages";

export default async function EditMerchProductPage({ params }: { params: { id: string } }) {
  const supabase = createServiceClient();
  const [{ data: product }, { data: categories }, { data: variants }, { data: images }] = await Promise.all([
    supabase.from("merch_products").select("*").eq("id", params.id).maybeSingle(),
    supabase.from("merch_categories").select("id, name").order("display_order"),
    supabase.from("merch_variants").select("*").eq("product_id", params.id).order("created_at"),
    supabase.from("merch_product_images").select("id, image_url, is_primary").eq("product_id", params.id).order("display_order"),
  ]);

  if (!product) notFound();

  const definitions = Array.isArray(product.option_definitions) ? product.option_definitions : [];
  const initial: MerchFormValue = {
    name: product.name,
    slug: product.slug,
    description: product.description ?? "",
    price: String(product.price),
    compareAtPrice: product.compare_at_price == null ? "" : String(product.compare_at_price),
    categoryId: product.category_id ?? "",
    status: product.status,
    isFeatured: product.is_featured,
    isLimitedEdition: product.is_limited_edition,
    badge: product.badge ?? "",
    sku: product.sku ?? "",
    hasVariants: product.has_variants,
    stockQuantity: String(product.stock_quantity),
    optionDefinitions: definitions.map((option: { name: string; values: string[] }) => ({
      name: option.name,
      values: (option.values ?? []).join(", "),
    })),
    variants: (variants ?? []).map((variant) => ({
      id: variant.id,
      sku: variant.sku ?? "",
      options: (variant.options ?? {}) as Record<string, string>,
      priceOverride: variant.price_override == null ? "" : String(variant.price_override),
      stockQuantity: String(variant.stock_quantity),
      isActive: variant.is_active,
    })),
  };

  return (
    <div className="px-4 py-5 sm:px-6 max-w-3xl mx-auto">
      <h2 className="font-display text-3xl mb-4">{product.name}</h2>
      <MerchAdminNav />
      <MerchProductForm initial={initial} categories={categories ?? []} productId={product.id} />
      <MerchImages productId={product.id} images={images ?? []} />
    </div>
  );
}
