import { createServiceClient } from "@/lib/supabase/server";
import { money, variantLabel } from "@/lib/merch/format";
import { MerchAdminNav } from "@/components/admin/MerchAdminNav";
import { MerchOrderActions } from "@/components/admin/MerchOrderActions";

export default async function MerchOrdersAdminPage() {
  const supabase = createServiceClient();
  const { data: orders } = await supabase
    .from("merch_orders")
    .select("id, order_number, total, payment_status, order_status, contact_phone, shipping_address, created_at, merch_order_items(quantity, product_name_snapshot, variant_snapshot)")
    .order("created_at", { ascending: false })
    .limit(50);

  return (
    <div className="px-4 py-5 sm:px-6 max-w-3xl mx-auto">
      <h2 className="font-display text-3xl mb-4">Pedidos de merch</h2>
      <MerchAdminNav />
      <div className="grid gap-3">
        {(orders ?? []).length === 0 ? <p className="text-sm text-espresso-400">Sin pedidos.</p> : null}
        {(orders ?? []).map((order) => {
          const address = (order.shipping_address ?? {}) as {
            name?: string;
            line1?: string;
            municipality?: string;
            department?: string;
          };
          return (
            <article key={order.id} className="rounded-2xl border border-[var(--border)] bg-white p-4 text-sm dark:bg-[var(--card)]">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium">{order.order_number}</p>
                <p>{money(Number(order.total))}</p>
              </div>
              <p className="mt-1 text-espresso-400">
                {order.payment_status} · {order.order_status}
                {order.contact_phone ? ` · ${order.contact_phone}` : ""}
              </p>
              <p className="mt-1">
                {address.name} · {address.line1}, {address.municipality}, {address.department}
              </p>
              <ul className="mt-2 grid gap-1">
                {(order.merch_order_items ?? []).map((item, index) => (
                  <li key={index}>
                    {item.quantity}× {item.product_name_snapshot}
                    {variantLabel(item.variant_snapshot as Record<string, string>)
                      ? ` · ${variantLabel(item.variant_snapshot as Record<string, string>)}`
                      : ""}
                  </li>
                ))}
              </ul>
              <div className="mt-3">
                <MerchOrderActions id={order.id} paymentStatus={order.payment_status} orderStatus={order.order_status} />
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
