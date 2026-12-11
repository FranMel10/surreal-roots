import { createServiceClient } from "@/lib/supabase/server";

export type MerchVariant = {
  id: string;
  sku: string | null;
  options: Record<string, string>;
  price_override: number | null;
  stock_quantity: number;
  is_active: boolean;
};

export type MerchImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  is_primary: boolean;
};

export type MerchProduct = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  compare_at_price: number | null;
  category_id: string | null;
  main_image: string | null;
  status: "draft" | "active" | "archived";
  is_featured: boolean;
  is_limited_edition: boolean;
  badge: string | null;
  sku: string | null;
  has_variants: boolean;
  stock_quantity: number;
  option_definitions: { name: string; values: string[] }[];
  category?: { name: string; slug: string } | null;
};

export function unitPrice(productPrice: number, variant: { price_override: number | null } | null) {
  return Number(variant?.price_override ?? productPrice);
}

export function availableUnits(product: Pick<MerchProduct, "has_variants" | "stock_quantity">, variants: MerchVariant[]) {
  if (!product.has_variants) return product.stock_quantity;
  return variants.filter((variant) => variant.is_active).reduce((sum, variant) => sum + variant.stock_quantity, 0);
}

export function fromPrice(product: Pick<MerchProduct, "price" | "has_variants">, variants: MerchVariant[]) {
  const active = variants.filter((variant) => variant.is_active && variant.stock_quantity > 0);
  const pool = active.length > 0 ? active : variants.filter((variant) => variant.is_active);
  if (!product.has_variants || pool.length === 0) return Number(product.price);
  return Math.min(...pool.map((variant) => unitPrice(product.price, variant)));
}

export async function loadMerchSettings() {
  const supabase = createServiceClient();
  const { data } = await supabase.from("merch_settings").select("shipping_cost").eq("id", 1).maybeSingle();
  return { shippingCost: Number(data?.shipping_cost ?? 0) };
}

export async function loadActiveCategories() {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("merch_categories")
    .select("id, name, slug, description, display_order")
    .eq("is_active", true)
    .order("display_order");
  return data ?? [];
}

export async function loadCatalog(filters: { category?: string; q?: string }) {
  const supabase = createServiceClient();
  let query = supabase
    .from("merch_products")
    .select("id, name, slug, description, price, compare_at_price, category_id, main_image, status, is_featured, is_limited_edition, badge, sku, has_variants, stock_quantity, option_definitions, merch_categories(name, slug)")
    .eq("status", "active")
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.q) {
    query = query.ilike("name", `%${filters.q.replace(/[%_]/g, "")}%`);
  }

  const { data: products, error } = await query;
  if (error) {
    console.error("merch catalog:", error.message);
    return { products: [], unavailable: true as const };
  }
  const ids = (products ?? []).map((product) => product.id);
  const { data: variants } = ids.length
    ? await supabase
        .from("merch_variants")
        .select("id, product_id, sku, options, price_override, stock_quantity, is_active")
        .in("product_id", ids)
        .eq("is_active", true)
    : { data: [] };

  const byProduct = new Map<string, MerchVariant[]>();
  for (const variant of variants ?? []) {
    const list = byProduct.get(variant.product_id) ?? [];
    list.push({
      id: variant.id,
      sku: variant.sku,
      options: (variant.options ?? {}) as Record<string, string>,
      price_override: variant.price_override == null ? null : Number(variant.price_override),
      stock_quantity: variant.stock_quantity,
      is_active: variant.is_active,
    });
    byProduct.set(variant.product_id, list);
  }

  const categorySlug = filters.category;
  const rows = (products ?? [])
    .map((product) => {
      const category = Array.isArray(product.merch_categories)
        ? product.merch_categories[0]
        : product.merch_categories;
      return {
        ...(product as unknown as MerchProduct),
        price: Number(product.price),
        compare_at_price: product.compare_at_price == null ? null : Number(product.compare_at_price),
        category: category ? { name: category.name, slug: category.slug } : null,
        variants: byProduct.get(product.id) ?? [],
      };
    })
    .filter((product) => !categorySlug || categorySlug === "all" || product.category?.slug === categorySlug);

  return { products: rows, unavailable: false as const };
}

export async function loadProductBySlug(slug: string) {
  const supabase = createServiceClient();
  const { data: product } = await supabase
    .from("merch_products")
    .select("id, name, slug, description, price, compare_at_price, category_id, main_image, status, is_featured, is_limited_edition, badge, sku, has_variants, stock_quantity, option_definitions, merch_categories(name, slug)")
    .eq("slug", slug)
    .eq("status", "active")
    .maybeSingle();

  if (!product) return null;

  const [{ data: variants }, { data: images }] = await Promise.all([
    supabase
      .from("merch_variants")
      .select("id, sku, options, price_override, stock_quantity, is_active")
      .eq("product_id", product.id)
      .eq("is_active", true)
      .order("created_at"),
    supabase
      .from("merch_product_images")
      .select("id, image_url, alt_text, display_order, is_primary")
      .eq("product_id", product.id)
      .order("display_order"),
  ]);

  const category = Array.isArray(product.merch_categories) ? product.merch_categories[0] : product.merch_categories;

  return {
    product: {
      ...(product as unknown as MerchProduct),
      price: Number(product.price),
      compare_at_price: product.compare_at_price == null ? null : Number(product.compare_at_price),
      category: category ? { name: category.name, slug: category.slug } : null,
    },
    variants: (variants ?? []).map((variant) => ({
      ...variant,
      options: (variant.options ?? {}) as Record<string, string>,
      price_override: variant.price_override == null ? null : Number(variant.price_override),
    })),
    images: (images ?? []) as MerchImage[],
  };
}
