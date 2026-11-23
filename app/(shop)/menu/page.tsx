import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { getOrderContextFromCookies } from "@/lib/session";
import { ProductCard } from "@/components/menu/ProductCard";
import { getCurrentCustomerId } from "@/lib/customer";
import { getActivePickupLocation, isWithFrancisco } from "@/lib/orders/pickupLocations";
import { DirectionsLink } from "@/components/order/DirectionsLink";
import { SaturnaliaMark } from "@/components/home/SaturnaliaMark";

function menuRank(name: string) {
  const key = name.toLowerCase();
  if (key.includes("navide") || key.includes("rubí") || key.includes("rubi")) return 0;
  if (key.includes("menta")) return 1;
  if (key.includes("temporada") || key.includes("elixir") || key.includes("otoño") || key.includes("otono")) return 2;
  if (key.includes("clásico") || key.includes("clasico")) return 3;
  if (key.includes("pacamara")) return 4;
  if (key.includes("prensa")) return 5;
  return 6;
}

export default async function MenuPage() {
  const supabase = createServiceClient();
  const orderContext = getOrderContextFromCookies();
  const customerId = await getCurrentCustomerId();

  const [{ data: products }, { data: customer }] = await Promise.all([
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
  let directionsUrl: string | null = null;
  if (orderContext?.type === "pickup") {
    const location = await getActivePickupLocation(orderContext.locationId);
    fulfillmentLabel = !location
      ? ""
      : isWithFrancisco(location.name)
        ? "Recogés con Francisco"
        : `Retirás en ${location.name}`;
    directionsUrl = location?.directionsUrl ?? null;
  } else if (orderContext?.type === "delivery") {
    fulfillmentLabel = `Entrega en: ${orderContext.address}`;
  }

  const showFirstPoundHint = Boolean(customerId && customer && !customer.first_pound_discount_used);
  const menu = [...(products ?? [])].sort((a, b) => menuRank(a.name) - menuRank(b.name));

  return (
    <div>
      <header className="px-4 sm:px-6 py-6 max-w-4xl mx-auto">
        <div className="mb-3">
          <SaturnaliaMark />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl">Menú</h1>
        {fulfillmentLabel ? (
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-2">
            {fulfillmentLabel}
            {directionsUrl ? (
              <>
                {" · "}
                <DirectionsLink href={directionsUrl} className="text-clay" />
              </>
            ) : null}
          </p>
        ) : (
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-2">
            Pickup / Recogida o delivery lo elegís al pedir.{" "}
            <Link href="/order?next=/menu" className="text-clay">
              Elegir ahora
            </Link>
          </p>
        )}
        {showFirstPoundHint ? (
          <p className="text-sm text-clay mt-3">
            15% en tu primera libra. Una vez. No es el café de feria ni el cashback.
          </p>
        ) : null}
      </header>

      <div className="px-4 sm:px-6 pb-24 max-w-4xl mx-auto grid gap-5 sm:grid-cols-2">
        {menu.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
