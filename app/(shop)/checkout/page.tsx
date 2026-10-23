import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { getOrderContextFromCookies } from "@/lib/session";
import { getCurrentCustomerId } from "@/lib/customer";
import { CheckoutClient } from "@/components/checkout/CheckoutClient";
import { getActivePickupLocation, isWithFrancisco } from "@/lib/orders/pickupLocations";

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
  const [{ data: customer }, { data: pendingOrder }] = await Promise.all([
    supabase.from("customers").select("cashback_balance").eq("id", customerId).maybeSingle(),
    supabase
      .from("orders")
      .select("id, subtotal, first_pound_discount, voucher_discount, voucher_code, cashback_applied, total")
      .eq("customer_id", customerId)
      .eq("status", "pending_payment")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  let fulfillmentLabel = "";
  let directionsUrl: string | null = null;
  if (orderContext.type === "pickup") {
    const location = await getActivePickupLocation(orderContext.locationId);
    if (!location) {
      redirect("/order/location?next=/checkout");
    }
    fulfillmentLabel = isWithFrancisco(location.name)
      ? "Recogés con Francisco Armando. Te escribimos para cuadrar el punto."
      : `Retirás en ${location.name} — ${location.address}`;
    directionsUrl = location.directionsUrl;
  } else {
    fulfillmentLabel = `Entrega en: ${orderContext.address}`;
  }

  return (
    <CheckoutClient
      fulfillmentLabel={fulfillmentLabel}
      isDelivery={orderContext.type === "delivery"}
      directionsUrl={directionsUrl}
      cashbackBalance={Number(customer?.cashback_balance ?? 0)}
      unpaidOrder={
        pendingOrder
          ? {
              orderId: pendingOrder.id,
              subtotal: Number(pendingOrder.subtotal ?? 0),
              firstPoundDiscount: Number(pendingOrder.first_pound_discount ?? 0),
              voucherDiscount: Number(pendingOrder.voucher_discount ?? 0),
              voucherCode: pendingOrder.voucher_code ?? null,
              cashbackApplied: Number(pendingOrder.cashback_applied ?? 0),
              total: Number(pendingOrder.total ?? 0),
            }
          : null
      }
    />
  );
}
