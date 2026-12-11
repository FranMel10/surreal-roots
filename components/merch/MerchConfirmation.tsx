import Link from "next/link";
import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { money, variantLabel } from "@/lib/merch/format";

async function loadOrder(field: "id" | "identificador_enlace_comercio", value: string) {
  const supabase = createServiceClient();
  const { data: order } = await supabase
    .from("merch_orders")
    .select("id, order_number, total, shipping_cost, payment_status, order_status, shipping_address, merch_order_items(quantity, unit_price, product_name_snapshot, variant_snapshot)")
    .eq(field, value)
    .maybeSingle();
  return order;
}

export default async function MerchConfirmation({
  orderId,
  identificador,
}: {
  orderId?: string;
  identificador?: string;
}) {
  const order = orderId
    ? await loadOrder("id", orderId)
    : identificador
      ? await loadOrder("identificador_enlace_comercio", identificador)
      : null;

  if (!order) {
    return (
      <main className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="font-merch text-4xl">No encontramos el pedido</h1>
        <p className="mt-3 text-sm">Si ya pagaste, el webhook de Wompi lo confirma. Revisá tus pedidos en un momento.</p>
        <Link href="/merch/orders" className="mt-6 inline-block text-xs uppercase tracking-[0.16em] text-[#002D96]">
          Ver pedidos
        </Link>
      </main>
    );
  }

  const paid = order.payment_status === "paid";
  const address = (order.shipping_address ?? {}) as { line1?: string; municipality?: string; department?: string };

  return (
    <main className="mx-auto max-w-lg px-4 py-12">
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#002D96]">{paid ? "Pago confirmado" : "Pago en proceso"}</p>
      <h1 className="mt-2 font-merch text-4xl">{order.order_number}</h1>
      <p className="mt-3 text-sm text-[#171717]/70">
        {paid
          ? "Wompi confirmó el pago. Te escribimos para coordinar el envío."
          : "Esta página no marca el pedido como pagado. Wompi avisa al servidor cuando el cobro es real."}
      </p>
      <div className="mt-6 border border-[#171717]/10 bg-white p-4 text-sm">
        <ul className="grid gap-2">
          {(order.merch_order_items ?? []).map((item, index) => (
            <li key={index} className="flex justify-between gap-3">
              <span>
                {item.quantity}× {item.product_name_snapshot}
                {variantLabel(item.variant_snapshot as Record<string, string>)
                  ? ` (${variantLabel(item.variant_snapshot as Record<string, string>)})`
                  : ""}
              </span>
              <span>{money(Number(item.unit_price) * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 border-t border-[#171717]/10 pt-3">Envío incluido en el total: {money(Number(order.shipping_cost))}</p>
        <p className="mt-1 font-medium">Total {money(Number(order.total))}</p>
        {address.line1 ? (
          <p className="mt-3 text-[#171717]/70">
            {address.line1}, {address.municipality}, {address.department}
          </p>
        ) : null}
      </div>
      {!paid ? (
        <form className="mt-4" action={`/merch/confirmacion/${order.id}`}>
          <button type="submit" className="text-xs uppercase tracking-[0.16em] text-[#002D96]">
            Actualizar estado
          </button>
        </form>
      ) : null}
      <Link href="/merch/orders" className="mt-6 inline-block text-xs uppercase tracking-[0.16em]">
        Ver pedidos
      </Link>
    </main>
  );
}

export async function MerchConfirmationById({ params }: { params: { orderId: string } }) {
  return <MerchConfirmation orderId={params.orderId} />;
}

export async function MerchConfirmationByQuery({
  searchParams,
}: {
  searchParams: { identificador?: string };
}) {
  if (searchParams.identificador?.startsWith("merch-")) {
    return <MerchConfirmation identificador={searchParams.identificador} />;
  }
  redirect("/merch");
}
