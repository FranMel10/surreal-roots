import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { getOrderContextFromCookies } from "@/lib/session";
import { getCurrentCustomerId } from "@/lib/customer";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";

export default async function CheckoutPage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    redirect("/sign-in?redirect_url=/checkout");
  }

  const orderContext = getOrderContextFromCookies();
  if (!orderContext) {
    redirect("/order");
  }

  const supabase = createServiceClient();
  const { data: customer } = await supabase
    .from("customers")
    .select("cashback_balance")
    .eq("id", customerId)
    .maybeSingle();

  let fulfillmentLabel = "";
  if (orderContext.type === "pickup") {
    const { data: location } = await supabase
      .from("locations")
      .select("name, address")
      .eq("id", orderContext.locationId)
      .single();
    fulfillmentLabel = location ? `Retirás en ${location.name} — ${location.address}` : "Retiro en sucursal";
  } else {
    fulfillmentLabel = `Entrega en: ${orderContext.address}`;
  }

  return (
    <CheckoutClient
      fulfillmentLabel={fulfillmentLabel}
      cashbackBalance={Number(customer?.cashback_balance ?? 0)}
    />
  );
}
