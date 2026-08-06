import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import {
  getCustomerIdFromCookies,
  getOrderContextFromCookies,
  getReferralCodeFromCookies,
  SESSION_COOKIE_NAMES,
} from "@/lib/session";
import { crearEnlacePago } from "@/lib/wompi";
import { attributeAllyReferral } from "@/lib/allied/referrals";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
});

export async function POST(req: NextRequest) {
  const customerId = getCustomerIdFromCookies();
  const orderContext = getOrderContextFromCookies();

  if (!customerId || !orderContext) {
    return NextResponse.json({ error: "Sesión inválida, volvé a empezar el pedido" }, { status: 401 });
  }

  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Carrito inválido" }, { status: 400 });
  }

  const supabase = createServiceClient();

  // Precios recalculados server-side: nunca confiamos en lo que manda el cliente.
  const productIds = parsed.data.items.map((i) => i.productId);
  const { data: products } = await supabase
    .from("products")
    .select("id, price, is_available")
    .in("id", productIds);

  const priceByProduct = new Map((products ?? []).filter((p) => p.is_available).map((p) => [p.id, p.price]));

  const orderItems = parsed.data.items
    .filter((item) => priceByProduct.has(item.productId))
    .map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      unit_price: priceByProduct.get(item.productId)!,
    }));

  if (orderItems.length === 0) {
    return NextResponse.json({ error: "Los productos del carrito ya no están disponibles" }, { status: 400 });
  }

  // Si el cliente ya tiene una orden sin pagar (pago falló, cerró la app,
  // reintentó), se abandona antes de crear la nueva — evita que queden
  // filas duplicadas vivas en pending_payment por cada reintento.
  
  await supabase
    .from("orders")
    .update({ status: "abandoned", updated_at: new Date().toISOString() })
    .eq("customer_id", customerId)
    .eq("status", "pending_payment");

  const subtotal = orderItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0);


  const { data: order, error } = await supabase
    .from("orders")
    .insert({
      customer_id: customerId,
      location_id: orderContext.type === "pickup" ? orderContext.locationId : null,
      fulfillment_type: orderContext.type,
      delivery_address: orderContext.type === "delivery" ? orderContext.address : null,
      subtotal,
      total: subtotal,
      status: "pending_payment",
    })
    .select("id")
    .single();

  if (error || !order) {
    return NextResponse.json({ error: "No se pudo crear el pedido" }, { status: 500 });
  }

  const { error: itemsError } = await supabase
    .from("order_items")
    .insert(orderItems.map((item) => ({ ...item, order_id: order.id })));

  if (itemsError) {
    return NextResponse.json({ error: "No se pudo guardar el detalle del pedido" }, { status: 500 });
  }

  // Referido aliado → Surreal Roots. Va acá, con la orden ya guardada, para
  // que la fila apunte a una conversión real. No bloquea el checkout: si
  // falla el tracking, el pedido sigue su curso.
  const referralCode = getReferralCodeFromCookies();
  let clearReferralCookie = false;

  if (referralCode) {
    clearReferralCookie = await attributeAllyReferral(supabase, {
      referralCode,
      customerId,
      orderId: order.id,
    });
  }

  // El pedido ya quedó guardado en pending_payment aunque falle lo que
  // sigue: no hacemos rollback por un error de Wompi, el checkout puede
  // reintentar el pago después sin perder la orden ni su detalle.
  const identificadorEnlaceComercio = `order-${order.id}`;
  const origin = req.nextUrl.origin;

  let urlEnlace: string | null = null;

  try {
    const enlace = await crearEnlacePago({
      identificadorEnlaceComercio,
      monto: subtotal,
      nombreProducto: "Pedido Surreal Roots Coffee",
      urlRedirect: `${origin}/confirmacion/${order.id}`,
      urlWebhook: `${origin}/api/webhooks/wompi`,
    });

    urlEnlace = enlace.urlEnlace;

    await supabase
      .from("orders")
      .update({
        identificador_enlace_comercio: identificadorEnlaceComercio,
        id_enlace_wompi: String(enlace.idEnlace),
      })
      .eq("id", order.id);
  } catch (err) {
    console.error(`No se pudo crear el enlace de pago para la orden ${order.id}:`, err);
  }

  const res = NextResponse.json({ orderId: order.id, urlEnlace });

  // Un referido se atribuye una sola vez: ya registrado, la cookie no debe
  // seguir contando los pedidos siguientes como referidos del aliado.
  if (clearReferralCookie) {
    res.cookies.set(SESSION_COOKIE_NAMES.referral, "", { path: "/", maxAge: 0 });
  }

  return res;
}
