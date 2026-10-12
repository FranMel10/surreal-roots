import { createServiceClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isLocationId(value: string | null | undefined): value is string {
  return Boolean(value && UUID_RE.test(value));
}

export type PickupLocation = {
  id: string;
  name: string;
  address: string;
  directionsUrl: string | null;
};

export function isWithFrancisco(name: string) {
  return /francisco/i.test(name);
}

/** Enlace https de Google Maps. share.google abre un esquema de app y Safari dice que no puede abrir la página. */
export function directionsUrlFor(name: string, address: string): string | null {
  if (isWithFrancisco(name)) return null;
  const query = [name, address]
    .map((part) => part.trim())
    .filter(Boolean)
    .join(", ");
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function withDirections(loc: { id: string; name: string; address: string }): PickupLocation {
  return { ...loc, directionsUrl: directionsUrlFor(loc.name, loc.address) };
}

export async function listPickupLocations() {
  const supabase = createServiceClient();
  const { data } = await supabase
    .from("locations")
    .select("id, name, address")
    .eq("supports_pickup", true)
    .eq("is_active", true)
    .order("name");

  return (data ?? [])
    .filter((loc) => !/feria\s+credisa\s+emprende/i.test(loc.name))
    .map(withDirections);
}

export async function getActivePickupLocation(locationId: string | null | undefined) {
  if (!isLocationId(locationId)) return null;
  const locations = await listPickupLocations();
  return locations.find((loc) => loc.id === locationId) ?? null;
}
