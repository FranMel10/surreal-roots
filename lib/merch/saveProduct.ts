import type { createServiceClient } from "@/lib/supabase/server";
import type { MerchProductInput } from "@/lib/merch/schema";

type ServiceClient = ReturnType<typeof createServiceClient>;

function emptyToNull(value: string | null | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export async function saveMerchProduct(supabase: ServiceClient, input: MerchProductInput, productId?: string) {
  const payload = {
    name: input.name,
    slug: input.slug,
    description: emptyToNull(input.description),
    price: input.price,
    compare_at_price: input.compareAtPrice ?? null,
    category_id: input.categoryId ?? null,
    status: input.status,
    is_featured: input.isFeatured,
    is_limited_edition: input.isLimitedEdition,
    badge: emptyToNull(input.badge) ?? (input.isLimitedEdition ? "LIMITED EDITION" : null),
    sku: emptyToNull(input.sku),
    has_variants: input.hasVariants,
    stock_quantity: input.hasVariants ? 0 : input.stockQuantity,
    option_definitions: input.hasVariants ? input.optionDefinitions : [],
  };

  const { data: slugOwner } = await supabase.from("merch_products").select("id").eq("slug", input.slug).maybeSingle();
  if (slugOwner && slugOwner.id !== productId) {
    return { ok: false as const, error: "Ese slug ya está en uso" };
  }

  let id = productId;
  if (id) {
    const { error } = await supabase.from("merch_products").update(payload).eq("id", id);
    if (error) return { ok: false as const, error: "No se pudo guardar el producto" };
  } else {
    const { data, error } = await supabase.from("merch_products").insert(payload).select("id").single();
    if (error || !data) return { ok: false as const, error: "No se pudo crear el producto" };
    id = data.id;
  }

  if (!id) return { ok: false as const, error: "No se pudo guardar el producto" };
  const variantResult = await syncVariants(supabase, id, input);
  if (!variantResult.ok) return variantResult;
  return { ok: true as const, id };
}

async function syncVariants(supabase: ServiceClient, productId: string, input: MerchProductInput) {
  const { data: existing } = await supabase.from("merch_variants").select("id").eq("product_id", productId);
  const kept = new Set(input.hasVariants ? input.variants.flatMap((variant) => (variant.id ? [variant.id] : [])) : []);

  for (const row of existing ?? []) {
    if (kept.has(row.id)) continue;
    const { error } = await supabase.from("merch_variants").delete().eq("id", row.id);
    if (error) {
      await supabase.from("merch_variants").update({ is_active: false }).eq("id", row.id);
    }
  }

  if (!input.hasVariants) return { ok: true as const };

  for (const variant of input.variants) {
    const row = {
      product_id: productId,
      sku: emptyToNull(variant.sku),
      options: variant.options,
      price_override: variant.priceOverride ?? null,
      stock_quantity: variant.stockQuantity,
      is_active: variant.isActive,
    };
    if (variant.id) {
      const { error } = await supabase.from("merch_variants").update(row).eq("id", variant.id).eq("product_id", productId);
      if (error) return { ok: false as const, error: "No se pudo guardar una variante. Revisá que no esté repetida." };
    } else {
      const { error } = await supabase.from("merch_variants").insert(row);
      if (error) return { ok: false as const, error: "No se pudo crear una variante. Revisá que no esté repetida." };
    }
  }

  return { ok: true as const };
}
