import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { normalizeContactPhone } from "@/lib/orders/contactPhone";
import { isRateLimited } from "@/lib/security/rateLimit";
import { checkoutSchema } from "@/lib/merch/schema";
import { attachMerchPaymentLink } from "@/lib/merch/payment";
import { LOCALE_COOKIE, parseLocale, type Locale } from "@/lib/i18n/locale";

function say(locale: Locale, es: string, en: string) {
  return locale === "en" ? en : es;
}

function checkoutError(message: string, locale: Locale) {
  if (message.includes("insufficient stock")) {
    return { error: say(locale, "No hay suficiente existencia de una pieza.", "There isn't enough stock of one piece."), status: 409 };
  }
  if (message.includes("unavailable") || message.includes("variant")) {
    return { error: say(locale, "Una pieza ya no está disponible.", "One piece is no longer available."), status: 400 };
  }
  if (message.includes("invalid phone")) {
    return { error: say(locale, "Necesitamos un número de El Salvador, 8 dígitos.", "We need an El Salvador number, 8 digits."), status: 400 };
  }
  if (message.includes("invalid address")) {
    return { error: say(locale, "Revisá la dirección de envío.", "Check the shipping address."), status: 400 };
  }
  if (message.includes("pending order")) {
    return { error: say(locale, "Hay un pago de merch sin cerrar. Intentá otra vez.", "A merch payment is still open. Try again."), status: 409 };
  }
  return { error: say(locale, "No se pudo crear el pedido.", "The order could not be created."), status: 500 };
}

export async function POST(req: NextRequest) {
  const locale = parseLocale(req.cookies.get(LOCALE_COOKIE)?.value);
  const customerId = await getCurrentCustomerId();
  if (!customerId) {
    return NextResponse.json({ error: say(locale, "Entrá con tu correo para pagar.", "Sign in with your email to pay.") }, { status: 401 });
  }

  const parsed = checkoutSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: say(locale, "Revisá los datos del envío y el carrito.", "Check the shipping details and the bag.") }, { status: 400 });
  }

  const contactPhone = normalizeContactPhone(parsed.data.contactPhone);
  if (!contactPhone) {
    return NextResponse.json(
      { error: say(locale, "Necesitamos un número de El Salvador, 8 dígitos, para contactarte.", "We need an 8-digit El Salvador number to reach you.") },
      { status: 400 }
    );
  }

  const supabase = createServiceClient();
  if (await isRateLimited(supabase, `merch:${customerId}`, 8, 10 * 60 * 1000)) {
    return NextResponse.json({ error: say(locale, "Demasiados intentos. Esperá un momento.", "Too many attempts. Wait a moment.") }, { status: 429 });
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
      return NextResponse.json({ error: say(locale, "No se pudo liberar el pedido anterior.", "The previous order could not be released.") }, { status: 500 });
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
    const mapped = checkoutError(error?.message ?? "", locale);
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
      { error: say(locale, "No se pudo abrir el pago. La existencia volvió al inventario.", "The payment could not be opened. Stock went back to inventory.") },
      { status: 502 }
    );
  }
}
