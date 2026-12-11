import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { normalizeContactPhone } from "@/lib/orders/contactPhone";
import { isRateLimited } from "@/lib/security/rateLimit";
import { checkoutSchema } from "@/lib/merch/schema";
import { attachMerchPaymentLink } from "@/lib/merch/payment";

function checkoutError(message: string) {
  if (message.includes("insufficient stock")) {
    return { error: "No hay suficiente existencia de una pieza.", status: 409 };
  }
  if (message.includes("unavailable") || message.includes("variant")) {
    return { error: "Una pieza ya no está disponible.", status: 400 };
  }
  if (message.includes("invalid phone")) {
    return { error: "Necesitamos un número de El Salvador, 8 dígitos.", status: 400 };
  }
  if (message.includes("invalid address")) {
    return { error: "Revisá la dirección de envío.", status: 400 };
  }
  if (message.includes("pending order")) {
    return { error: "Hay un pago de merch sin cerrar. Intentá otra vez.", status: 409 };
  }
  return { error: "No se pudo crear el pedido.", status: 500 };
}

export async function POST(req: NextRequest) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: "Entrá con tu correo para pagar." }, { status: 401 });
  }

  const parsed = checkoutSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Revisá los datos del envío y el carrito." }, { status: 400 });
  }

  const contactPhone = normalizeContactPhone(parsed.data.contactPhone);
  if (!contactPhone) {
    return NextResponse.json(
      { error: "Necesitamos un número de El Salvador, 8 dígitos, para contactarte." },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();
  if (await isRateLimited(supabase, `merch:${customerId}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "Demasiados intentos. Esperá un momento." }, { status: 429 });
  }

  const { data: pending } = await supabase
    .from("merch_orders")
    .select("id")
    .eq("customer_id", customerId)
    .eq("payment_status", "pending")
    .maybeSingle();

  if (pending) {
    const { error: releaseError } = await supabase.rpc("release_merch_order", { p_order_id: pending.id });
    if (releaseError) {
      return NextResponse.json({ error: "No se pudo liberar el pedido anterior." }, { status: 500 });
    }
  }

  const { data, error } = await supabase.rpc("create_merch_order", {
    p_customer_id: customerId,
    p_items: parsed.data.items.map((item) => ({
      product_id: item.productId,
      variant_id: item.variantId,
      quantity: item.quantity,
    })),
    p_shipping: {
      name: parsed.data.shipping.name,
      line1: parsed.data.shipping.line1,
      municipality: parsed.data.shipping.municipality,
      department: parsed.data.shipping.department,
      notes: parsed.data.shipping.notes ?? "",
      phone: contactPhone,
    },
    p_contact_phone: contactPhone,
  });

  if (error || !data) {
    const mapped = checkoutError(error?.message ?? "");
    return NextResponse.json({ error: mapped.error }, { status: mapped.status });
  }

  const order = data as { id: string; total: number; order_number: string };

  try {
    const urlEnlace = await attachMerchPaymentLink(supabase, {
      orderId: order.id,
      total: Number(order.total),
      origin: req.nextUrl.origin,
    });
    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      urlEnlace,
    });
  } catch (err) {
    await supabase.rpc("release_merch_order", { p_order_id: order.id });
    console.error("Merch Wompi:", err);
    return NextResponse.json(
      { error: "No se pudo abrir el pago. La existencia volvió al inventario." },
      { status: 502 }
    );
  }
}
