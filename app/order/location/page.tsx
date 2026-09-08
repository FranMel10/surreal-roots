import { createServiceClient } from "@/lib/supabase/server";
import Link from "next/link";
import { safeInternalPath } from "@/lib/paths";

export default async function LocationPage({ searchParams }: { searchParams: { next?: string } }) {
  const next = safeInternalPath(searchParams.next, "/checkout");
  const supabase = createServiceClient();
  const { data: locations } = await supabase
    .from("locations")
    .select("id, name, address")
    .eq("supports_pickup", true)
    .eq("is_active", true);

  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <h1 className="font-display text-2xl mb-8 text-center">Elegí tu sucursal</h1>

      <div className="max-w-md mx-auto grid gap-3">
        {locations?.length ? (
          locations.map((loc) => (
            <Link
              key={loc.id}
              href={`/order/continue?location=${loc.id}&next=${encodeURIComponent(next)}`}
              className="rounded-md border border-[var(--border)] bg-[var(--card)] p-4 hover:border-clay transition-colors"
            >
              <p className="font-medium">{loc.name}</p>
              <p className="text-sm text-espresso-400 dark:text-espresso-100">{loc.address}</p>
            </Link>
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
