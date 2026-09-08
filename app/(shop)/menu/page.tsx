import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { getOrderContextFromCookies } from "@/lib/session";
import { CategoryTabs } from "@/components/menu/CategoryTabs";
import { ProductCard } from "@/components/menu/ProductCard";
import { getCurrentCustomerId } from "@/lib/customer";
import { LIBRA_CATEGORY_NAME } from "@/lib/orders/priceCart";

export default async function MenuPage() {
  const supabase = createServiceClient();
  const orderContext = getOrderContextFromCookies();
  const customerId = await getCurrentCustomerId();

  const [{ data: categories }, { data: products }, { data: customer }] = await Promise.all([
    supabase.from("categories").select("id, name").order("sort_order"),
    supabase
      .from("products")
      .select("id, category_id, name, description, price, image_url")
      .eq("is_available", true)
      .order("sort_order"),
    customerId
      ? supabase.from("customers").select("first_pound_discount_used").eq("id", customerId).maybeSingle()
      : Promise.resolve({ data: null }),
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

  const showFirstPoundHint = Boolean(customerId && customer && !customer.first_pound_discount_used);

  return (
    <div>
      <header className="px-6 py-5 border-b border-[var(--border)]">
        <h1 className="font-display text-2xl">Menú</h1>
        {fulfillmentLabel ? (
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-1">{fulfillmentLabel}</p>
        ) : (
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-1">
            Pickup o delivery lo elegís al pedir.{" "}
            <Link href="/order?next=/menu" className="text-clay">
              Elegir ahora
            </Link>
          </p>
        )}
        {showFirstPoundHint ? (
          <p className="text-sm text-clay mt-2">15% en tu primera libra. Una vez. No es el café de feria ni el cashback.</p>
        ) : null}
      </header>

      <CategoryTabs categories={categories ?? []} />

      <div className="px-6 py-6 grid gap-10 pb-24">
        {(categories ?? []).map((category) => {
          const categoryProducts = (products ?? []).filter((p) => p.category_id === category.id);
          if (categoryProducts.length === 0) return null;
          const isLibra = category.name === LIBRA_CATEGORY_NAME;

          return (
            <section key={category.id} id={`category-${category.id}`}>
              <h2 className="font-display text-lg mb-3">{category.name}</h2>
              {isLibra && showFirstPoundHint ? (
                <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-3">
                  El 15% se aplica solo a una libra, en el checkout.
                </p>
              ) : null}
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
