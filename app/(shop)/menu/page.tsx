import { createServiceClient } from "@/lib/supabase/server";
import { getOrderContextFromCookies } from "@/lib/session";
import { CategoryTabs } from "@/components/menu/CategoryTabs";
import { ProductCard } from "@/components/menu/ProductCard";

export default async function MenuPage() {
  const supabase = createServiceClient();
  const orderContext = getOrderContextFromCookies();

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase.from("categories").select("id, name").order("sort_order"),
    supabase
      .from("products")
      .select("id, category_id, name, description, price, image_url")
      .eq("is_available", true)
      .order("sort_order"),
  ]);

  let fulfillmentLabel = "";
  if (orderContext?.type === "pickup") {
    const { data: location } = await supabase
      .from("locations")
      .select("name, address")
      .eq("id", orderContext.locationId)
      .single();
    fulfillmentLabel = location ? `Retirás en ${location.name}` : "Retiro en sucursal";
  } else if (orderContext?.type === "delivery") {
    fulfillmentLabel = `Entrega en: ${orderContext.address}`;
  }

  return (
    <div>
      <header className="px-6 py-6 border-b border-[var(--border)]">
        <h1 className="font-display text-2xl">Surreal Roots Coffee</h1>
        {fulfillmentLabel && (
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-1">{fulfillmentLabel}</p>
        )}
      </header>

      <CategoryTabs categories={categories ?? []} />

      <div className="px-6 py-6 grid gap-10 pb-24">
        {(categories ?? []).map((category) => {
          const categoryProducts = (products ?? []).filter((p) => p.category_id === category.id);
          if (categoryProducts.length === 0) return null;

          return (
            <section key={category.id} id={`category-${category.id}`}>
              <h2 className="font-display text-lg mb-3">{category.name}</h2>
              <div className="grid gap-3 max-w-2xl">
                {categoryProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
