import { listPickupLocations } from "@/lib/orders/pickupLocations";
import { safeInternalPath } from "@/lib/paths";
import { OrderBackLink } from "@/components/order/OrderBackLink";

export default async function LocationPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeInternalPath(searchParams.next, "/checkout");
  const locations = await listPickupLocations();

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <OrderBackLink href={`/order?next=${encodeURIComponent(next)}`} label="Volver" />
      <h1 className="font-display text-2xl mb-2 text-center">Elegí tu sucursal</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8">
        Tocá la sucursal para recoger ahí. Cómo llegar abre el mapa de Google.
      </p>

      <div className="max-w-md mx-auto grid gap-3">
        {locations.length ? (
          locations.map((loc) => (
            <div
              key={loc.id}
              className="rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-4"
            >
              <form action="/order/continue" method="post">
                <input type="hidden" name="locationId" value={loc.id} />
                <input type="hidden" name="next" value={next} />
                <button type="submit" className="sr-press w-full text-left">
                  <p className="font-medium">{loc.name}</p>
                  <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-1">{loc.address}</p>
                </button>
              </form>
              {loc.directionsUrl ? (
                <a
                  href={loc.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sr-press mt-3 inline-flex text-sm text-clay"
                >
                  Cómo llegar
                </a>
              ) : null}
            </div>
          ))
        ) : (
          <p className="text-center text-sm text-espresso-400">
            No hay sucursales configuradas todavía. Agregalas desde el panel admin.
          </p>
        )}
      </div>
    </div>
  );
}
