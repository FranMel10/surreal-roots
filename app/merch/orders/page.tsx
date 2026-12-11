import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { money, variantLabel } from "@/lib/merch/format";
import { getLocale } from "@/lib/i18n/getLocale";
import { merchCopy } from "@/lib/i18n/merch";
import { phraseLabel } from "@/lib/i18n/labels";

export default async function MerchOrdersPage() {
  const copy = merchCopy(getLocale());
  const locale = getLocale();
  const payment: Record<string, string> = {
    pending: copy.paymentPending,
    paid: copy.paymentPaid,
    failed: copy.paymentFailedStatus,
  };
  const status: Record<string, string> = {
    pending: copy.statusPending,
    confirmed: copy.statusConfirmed,
    shipped: copy.statusShipped,
    cancelled: copy.statusCancelled,
  };
  const customerId = await getCurrentCustomerId();
  if (!customerId) redirect("/sign-in?redirect_url=/merch/orders");

  const supabase = createServiceClient();
  const { data: orders } = await supabase
    .from("merch_orders")
    .select("id, order_number, total, payment_status, order_status, created_at, merch_order_items(quantity, product_name_snapshot, variant_snapshot)")
    .eq("customer_id", customerId)
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <h1 className="font-merch text-4xl sm:text-5xl">{copy.orders}</h1>
      <div className="mt-8 grid gap-4">
        {(orders ?? []).length === 0 ? <p className="text-sm">{copy.noOrders}</p> : null}
        {(orders ?? []).map((order) => (
          <article key={order.id} className="border border-[#171717]/10 bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{order.order_number}</p>
              <p>{money(Number(order.total))}</p>
            </div>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#171717]/60">
              {payment[order.payment_status] ?? order.payment_status} · {status[order.order_status] ?? order.order_status}
            </p>
            <ul className="mt-3 grid gap-1 text-sm">
              {(order.merch_order_items ?? []).map((item, index) => (
                <li key={index}>
                  {item.quantity}× {item.product_name_snapshot}
                  {variantLabel(item.variant_snapshot as Record<string, string>)
                    ? ` · ${phraseLabel(locale, variantLabel(item.variant_snapshot as Record<string, string>))}`
                    : ""}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <Link href="/merch" className="mt-8 inline-block text-xs uppercase tracking-[0.16em] text-[#002D96]">
        {copy.backToShop}
      </Link>
    </main>
  );
}
