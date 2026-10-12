import { isWithFrancisco, listPickupLocations } from "@/lib/orders/pickupLocations";
import { safeInternalPath } from "@/lib/paths";
import { OrderBackLink } from "@/components/order/OrderBackLink";
import { PickupChoices } from "@/components/order/PickupChoices";

export const dynamic = "force-dynamic";

export default async function LocationPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeInternalPath(searchParams.next, "/checkout");
  const locations = await listPickupLocations();
  const withFrancisco = locations.filter((loc) => isWithFrancisco(loc.name));
  const stores = locations.filter((loc) => !isWithFrancisco(loc.name));

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <OrderBackLink href={`/order?next=${encodeURIComponent(next)}`} label="Volver" />
      <h1 className="font-display text-2xl mb-2 text-center">¿Dónde lo recogés?</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8">
        Podés pasar por una tienda, o recogerlo con Francisco. Cómo llegar abre el mapa.
      </p>

      {locations.length === 0 ? (
        <p className="text-center text-sm text-espresso-400">
          No hay sucursales configuradas todavía. Agregalas desde el panel admin.
        </p>
      ) : (
        <PickupChoices next={next} handoff={withFrancisco} stores={stores} />
      )}
    </div>
  );
}
