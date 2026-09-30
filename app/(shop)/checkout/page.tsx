import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { getOrderContextFromCookies } from "@/lib/session";
import { getCurrentCustomerId } from "@/lib/customer";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getActivePickupLocation } from "@/lib/orders/pickupLocations";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    redirect("/sign-in?redirect_url=/checkout");
  }

  const orderContext = getOrderContextFromCookies();
  if (!orderContext) {
    redirect("/order?next=/checkout");
  }

  const supabase = createServiceClient();
  const { data: customer } = await supabase
    .from("customers")
    .select("cashback_balance")
    .eq("id", customerId)
    .maybeSingle();

  let fulfillmentLabel = "";
  let directionsUrl: string | null = null;
  if (orderContext.type === "pickup") {
    const location = await getActivePickupLocation(orderContext.locationId);
    if (!location) {
      redirect("/order/location?next=/checkout");
    }
    fulfillmentLabel = `Retirás en ${location.name} — ${location.address}`;
    directionsUrl = location.directionsUrl;
  } else {
    fulfillmentLabel = `Entrega en: ${orderContext.address}`;
  }

  return (
    <CheckoutClient
      fulfillmentLabel={fulfillmentLabel}
      directionsUrl={directionsUrl}
      cashbackBalance={Number(customer?.cashback_balance ?? 0)}
    />
  );
}
