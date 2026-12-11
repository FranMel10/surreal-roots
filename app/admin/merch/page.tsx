import Link from "next/link";
import { createServiceClient } from "@/lib/supabase/server";
import { money } from "@/lib/merch/format";
import { MerchAdminNav } from "@/components/admin/MerchAdminNav";

export default async function MerchAdminHome() {
  const supabase = createServiceClient();
  const [{ count: total }, { count: active }, { data: products }, { count: orders }, { data: recent }] = await Promise.all([
    supabase.from("merch_products").select("id", { count: "exact", head: true }).neq("status", "archived"),
    supabase.from("merch_products").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("merch_products").select("id, has_variants, stock_quantity, status").neq("status", "archived"),
    supabase.from("merch_orders").select("id", { count: "exact", head: true }),
    supabase
      .from("merch_orders")
      .select("id, order_number, total, payment_status, order_status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const ids = (products ?? []).filter((product) => product.has_variants).map((product) => product.id);
  const { data: variants } = ids.length
    ? await supabase.from("merch_variants").select("product_id, stock_quantity, is_active").in("product_id", ids)
    : { data: [] };

  const stockByProduct = new Map<string, number>();
  for (const variant of variants ?? []) {
    if (!variant.is_active) continue;
    stockByProduct.set(variant.product_id, (stockByProduct.get(variant.product_id) ?? 0) + variant.stock_quantity);
  }
  const outOfStock = (products ?? []).filter((product) => {
    if (product.status !== "active") return false;
    const units = product.has_variants ? stockByProduct.get(product.id) ?? 0 : product.stock_quantity;
    return units <= 0;
  }).length;

  return (
    <div className="px-4 py-5 sm:px-6 max-w-4xl mx-auto">
      <h2 className="font-display text-3xl mb-4">Surreal Merch</h2>
      <MerchAdminNav />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Productos" value={String(total ?? 0)} />
        <Stat label="Activos" value={String(active ?? 0)} />
        <Stat label="Sin stock" value={String(outOfStock)} />
        <Stat label="Pedidos" value={String(orders ?? 0)} />
      </div>
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-medium">Pedidos recientes</h3>
          <Link href="/admin/merch/pedidos" className="text-sm text-clay">
            Ver todos
          </Link>
        </div>
        <div className="grid gap-2">
          {(recent ?? []).length === 0 ? <p className="text-sm text-espresso-400">Todavía no hay pedidos de merch.</p> : null}
          {(recent ?? []).map((order) => (
            <div key={order.id} className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-white px-4 py-3 text-sm dark:bg-[var(--card)]">
              <span>{order.order_number}</span>
              <span>{money(Number(order.total))}</span>
              <span className="text-espresso-400">{order.payment_status}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-white p-4 dark:bg-[var(--card)]">
      <p className="text-sm text-espresso-400">{label}</p>
      <p className="mt-2 font-display text-3xl leading-none">{value}</p>
    </div>
  );
}
