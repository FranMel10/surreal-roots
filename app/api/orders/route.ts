import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/server";
import { getCustomerIdFromCookies, getOrderContextFromCookies } from "@/lib/session";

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

  return NextResponse.json({ orderId: order.id });
}
