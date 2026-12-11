import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";

const schema = z.object({
  orderStatus: z.enum(["confirmed", "shipped", "cancelled"]),
});

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data: order } = await supabase
    .from("merch_orders")
    .select("id, payment_status")
    .eq("id", params.id)
    .maybeSingle();

  if (!order) return NextResponse.json({ error: "No encontramos el pedido." }, { status: 404 });

  if (parsed.data.orderStatus === "cancelled" && order.payment_status !== "paid") {
    const { error } = await supabase.rpc("release_merch_order", { p_order_id: order.id });
    if (error) return NextResponse.json({ error: "No se pudo cancelar." }, { status: 500 });
    return NextResponse.json({ ok: true });
  }

  if (order.payment_status !== "paid") {
    return NextResponse.json({ error: "Este pedido todavía no está pagado." }, { status: 400 });
  }

  const { error } = await supabase
    .from("merch_orders")
    .update({ order_status: parsed.data.orderStatus })
    .eq("id", order.id);

  if (error) return NextResponse.json({ error: "No se pudo actualizar." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
