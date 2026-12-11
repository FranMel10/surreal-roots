import { loadMerchSettings } from "@/lib/merch/catalog";
import { MerchAdminNav } from "@/components/admin/MerchAdminNav";
import { MerchShippingForm } from "@/components/admin/MerchShippingForm";

export default async function MerchShippingPage() {
  const { shippingCost } = await loadMerchSettings();
  return (
    <div className="px-4 py-5 sm:px-6 max-w-3xl mx-auto">
      <h2 className="font-display text-3xl mb-2">Envío</h2>
      <p className="mb-4 text-sm text-espresso-400">
        Tarifa única para entregas en El Salvador. El checkout usa este monto y lo guarda en el pedido.
      </p>
      <MerchAdminNav />
      <MerchShippingForm shippingCost={shippingCost} />
    </div>
  );
}
