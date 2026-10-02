import type { createServiceClient } from "@/lib/supabase/server";

type ServiceClient = ReturnType<typeof createServiceClient>;

export const LIBRA_CATEGORY_NAME = "Café por libra";
export const FIRST_POUND_RATE = 0.15;

export type CartLine = { productId: string; quantity: number };

export type PricedCart = {
  orderItems: { product_id: string; quantity: number; unit_price: number }[];
  subtotal: number;
  firstPoundDiscount: number;
  cashbackApplied: number;
  total: number;
  firstPoundEligible: boolean;
  cashbackBalance: number;
};

function money(n: number): number {
  return Math.round(n * 100) / 100;
}

export async function priceCart(
  supabase: ServiceClient,
  params: {
    customerId: string;
    items: CartLine[];
    applyCashback: boolean;
  }
): Promise<{ ok: true; priced: PricedCart } | { ok: false; error: string; status: number }> {
  const productIds = params.items.map((i) => i.productId);
  const [{ data: products }, { data: libraCategory }] = await Promise.all([
    supabase.from("products").select("id, price, is_available, category_id").in("id", productIds),
    supabase.from("categories").select("id").eq("name", LIBRA_CATEGORY_NAME).maybeSingle(),
  ]);

  const libraCategoryId = libraCategory?.id ?? null;

  const available = new Map(
    (products ?? [])
      .filter((p) => p.is_available)
      .map((p) => [
        p.id,
        {
          price: Number(p.price),
          isLibra: libraCategoryId != null && p.category_id === libraCategoryId,
        },
      ])
  );

  const orderItems = params.items
    .filter((item) => available.has(item.productId))
    .map((item) => ({
      product_id: item.productId,
      quantity: item.quantity,
      unit_price: available.get(item.productId)!.price,
    }));

  if (orderItems.length === 0) {
    return { ok: false, error: "Los productos del carrito ya no están disponibles", status: 400 };
  }

  const subtotal = money(
    orderItems.reduce((sum, item) => sum + item.unit_price * item.quantity, 0)
  );

  const { data: customer } = await supabase
    .from("customers")
    .select("cashback_balance, first_pound_discount_used")
    .eq("id", params.customerId)
    .single();

  if (!customer) {
    return { ok: false, error: "Cliente no encontrado", status: 404 };
  }

  const cashbackBalance = Number(customer.cashback_balance ?? 0);

  let unpaidPoundHold = false;
  if (customer.first_pound_discount_used) {
    const { data: hold } = await supabase
      .from("orders")
      .select("id")
      .eq("customer_id", params.customerId)
      .eq("status", "pending_payment")
      .gt("first_pound_discount", 0)
      .limit(1)
      .maybeSingle();
    unpaidPoundHold = Boolean(hold);
  }

  const firstPoundEligible = !customer.first_pound_discount_used || unpaidPoundHold;

  let firstPoundDiscount = 0;
  if (firstPoundEligible) {
    const libraUnitPrices = orderItems
      .filter((item) => available.get(item.product_id)?.isLibra)
      .map((item) => item.unit_price);
    if (libraUnitPrices.length > 0) {
      const cheapestPound = Math.min(...libraUnitPrices);
      firstPoundDiscount = money(cheapestPound * FIRST_POUND_RATE);
    }
  }

  const afterPound = money(Math.max(subtotal - firstPoundDiscount, 0));
  const cashbackApplied = params.applyCashback
    ? money(Math.min(cashbackBalance, afterPound))
    : 0;
  const total = money(Math.max(afterPound - cashbackApplied, 0));

  return {
    ok: true,
    priced: {
      orderItems,
      subtotal,
      firstPoundDiscount,
      cashbackApplied,
      total,
      firstPoundEligible: firstPoundEligible && firstPoundDiscount > 0,
      cashbackBalance,
    },
  };
}
