import { DirectionsLink } from "@/components/order/DirectionsLink";

type PickupChoice = {
  id: string;
  name: string;
  address: string;
  directionsUrl: string | null;
};

function choiceHref(locationId: string, next: string) {
  const params = new URLSearchParams({ locationId, next });
  return `/order/continue?${params.toString()}`;
}

export function PickupChoices({
  next,
  handoff,
  stores,
}: {
  next: string;
  handoff: PickupChoice[];
  stores: PickupChoice[];
}) {
  return (
    <div className="max-w-md mx-auto grid gap-3">
      {handoff.map((loc) => (
        <a
          key={loc.id}
          href={choiceHref(loc.id, next)}
          className="sr-press block w-full text-left rounded-[24px] border border-[#C5A572] bg-[var(--card)] p-5"
        >
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#C5A572] mb-1">En mano</p>
          <p className="font-display text-2xl leading-tight">Recogés con Francisco</p>
          <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-2">
            Francisco Armando te lo entrega. Te escribimos para cuadrar el lugar y la hora.
          </p>
        </a>
      ))}
      {stores.map((loc) => (
        <div key={loc.id} className="rounded-[24px] border border-[var(--border)] bg-[var(--card)] p-4">
          <a href={choiceHref(loc.id, next)} className="sr-press block w-full text-left">
            <p className="font-medium">{loc.name}</p>
            <p className="text-sm text-espresso-400 dark:text-espresso-100 mt-1">{loc.address}</p>
          </a>
          {loc.directionsUrl ? (
            <DirectionsLink href={loc.directionsUrl} className="sr-press mt-3 inline-flex text-sm text-clay" />
          ) : null}
        </div>
      ))}
    </div>
  );
}
