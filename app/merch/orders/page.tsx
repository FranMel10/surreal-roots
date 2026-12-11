import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { money, variantLabel } from "@/lib/merch/format";

const PAYMENT: Record<string, string> = {
  pending: "Pago pendiente",
  paid: "Pagado",
  failed: "No pagado",
};

const ORDER: Record<string, string> = {
  pending: "Por confirmar",
  confirmed: "Confirmado",
  shipped: "Enviado",
  cancelled: "Cancelado",
};

export default async function MerchOrdersPage() {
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
      <h1 className="font-merch text-4xl sm:text-5xl">Pedidos</h1>
      <div className="mt-8 grid gap-4">
        {(orders ?? []).length === 0 ? <p className="text-sm">Todavía no hay pedidos de merch.</p> : null}
        {(orders ?? []).map((order) => (
          <article key={order.id} className="border border-[#171717]/10 bg-white p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="font-medium">{order.order_number}</p>
              <p>{money(Number(order.total))}</p>
            </div>
            <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[#171717]/60">
              {PAYMENT[order.payment_status] ?? order.payment_status} · {ORDER[order.order_status] ?? order.order_status}
            </p>
            <ul className="mt-3 grid gap-1 text-sm">
              {(order.merch_order_items ?? []).map((item, index) => (
                <li key={index}>
                  {item.quantity}× {item.product_name_snapshot}
                  {variantLabel(item.variant_snapshot as Record<string, string>)
                    ? ` · ${variantLabel(item.variant_snapshot as Record<string, string>)}`
                    : ""}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <Link href="/merch" className="mt-8 inline-block text-xs uppercase tracking-[0.16em] text-[#002D96]">
        Volver a la tienda
      </Link>
    </main>
  );
}
