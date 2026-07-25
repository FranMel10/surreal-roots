import { createServiceClient } from "@/lib/supabase/server";
import { getOrderContextFromCookies } from "@/lib/session";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export default async function CheckoutPage() {
  const orderContext = getOrderContextFromCookies();

  let fulfillmentLabel = "";
  if (orderContext?.type === "pickup") {
    const supabase = createServiceClient();
    const { data: location } = await supabase
      .from("locations")
      .select("name, address")
      .eq("id", orderContext.locationId)
      .single();
    fulfillmentLabel = location ? `Retirás en ${location.name} — ${location.address}` : "Retiro en sucursal";
  } else if (orderContext?.type === "delivery") {
    fulfillmentLabel = `Entrega en: ${orderContext.address}`;
  }

  return <CheckoutClient fulfillmentLabel={fulfillmentLabel} />;
}
