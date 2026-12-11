import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { loadMerchSettings } from "@/lib/merch/catalog";
import { CheckoutForm } from "@/components/merch/CheckoutForm";

export default async function MerchCheckoutPage() {
  const customerId = await getCurrentCustomerId();
  const { shippingCost } = await loadMerchSettings();
  let customerName = "";
  if (customerId) {
    const supabase = createServiceClient();
    const { data } = await supabase.from("customers").select("name").eq("id", customerId).maybeSingle();
    customerName = data?.name ?? "";
  }

  return (
    <main>
      <CheckoutForm shippingCost={shippingCost} customerName={customerName} signedIn={Boolean(customerId)} />
    </main>
  );
}
