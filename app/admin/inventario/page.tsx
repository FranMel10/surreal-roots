import { InventoryCountForm, type InventoryRow } from "@/components/admin/InventoryCountForm";
import { createServiceClient } from "@/lib/supabase/server";
import { formatBaseQuantity } from "@/lib/inventory/units";
import { resolveStaffSession } from "@/lib/staff/session";

export const dynamic = "force-dynamic";

type ItemRecord = {
  id: string;
  name: string;
  kind: "bulk" | "packaging" | "finished";
  base_unit: string;
  sort_order: number;
  inventory_balances: { quantity_base: number } | { quantity_base: number }[] | null;
};

type MovementRecord = {
  id: string;
  balance_after: number;
  note: string | null;
  staff_name: string;
  created_at: string;
  inventory_items: { name: string; base_unit: string } | { name: string; base_unit: string }[] | null;
};

function one<T>(value: T | T[] | null): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value;
}

function when(iso: string) {
  return new Date(iso).toLocaleString("es-SV", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function AdminInventarioPage() {
  const session = await resolveStaffSession();
  const canEdit = session?.role === "admin" || session?.role === "inventory";
  const supabase = createServiceClient();

  const [{ data: itemRows, error: itemsError }, { data: movementRows }] = await Promise.all([
    supabase
      .from("inventory_items")
      .select("id, name, kind, base_unit, sort_order, inventory_balances(quantity_base)")
      .eq("active", true)
      .order("sort_order"),
    supabase
      .from("inventory_movements")
      .select("id, balance_after, note, staff_name, created_at, inventory_items(name, base_unit)")
      .order("created_at", { ascending: false })
      .limit(12),
  ]);

  const items: InventoryRow[] = ((itemRows ?? []) as ItemRecord[]).map((item) => {
    const balance = one(item.inventory_balances);
    const formatted = formatBaseQuantity(Number(balance?.quantity_base ?? 0), item.base_unit);
    return {
      id: item.id,
      name: item.name,
      kind: item.kind,
      baseUnit: item.base_unit,
      amount: formatted.amount,
      suffix: formatted.suffix,
    };
  });

  const movements = ((movementRows ?? []) as MovementRecord[]).map((movement) => {
    const item = one(movement.inventory_items);
    const formatted = formatBaseQuantity(Number(movement.balance_after), item?.base_unit ?? "unit");
    return {
      id: movement.id,
      label: `${item?.name ?? "Producto"} quedó en ${formatted.amount} ${formatted.suffix}`,
      note: movement.note,
      staffName: movement.staff_name,
      createdAt: movement.created_at,
    };
  });

  return (
    <div className="px-4 py-5 sm:px-6 lg:px-8 lg:py-8 max-w-3xl">
      <h2 className="font-display text-3xl sm:text-4xl leading-none">Inventario</h2>
      <p className="mt-3 text-sm text-espresso-400 dark:text-espresso-100">
        {canEdit
          ? "Anotá las libras de café y las bolsas que hay ahora. Guardar reemplaza el saldo y deja el cambio en el historial."
          : "Así está el café y las bolsas. El conteo lo anota Inventario."}
      </p>

      {itemsError ? (
        <p className="mt-5 text-sm text-red-600">No se pudo cargar el inventario.</p>
      ) : canEdit ? (
        <InventoryCountForm items={items} />
      ) : (
        <div className="mt-5 grid gap-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex items-baseline justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white p-4 dark:bg-[var(--card)]"
            >
              <h3 className="font-medium">{item.name}</h3>
              <p className="font-display text-2xl leading-none">
                {item.amount} <span className="text-base">{item.suffix}</span>
              </p>
            </article>
          ))}
        </div>
      )}

      <section className="mt-8">
        <h3 className="font-medium">Historial</h3>
        {movements.length === 0 ? (
          <p className="mt-2 text-sm text-espresso-400 dark:text-espresso-100">Todavía no hay conteos.</p>
        ) : (
          <div className="mt-3 grid gap-2">
            {movements.map((movement) => (
              <article key={movement.id} className="rounded-xl bg-[#F6F1EA] px-3 py-2 text-sm dark:bg-black/20">
                <p>{movement.label}</p>
                <p className="text-espresso-400 dark:text-espresso-100">
                  {movement.staffName} · {when(movement.createdAt)}
                  {movement.note ? ` · ${movement.note}` : ""}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
