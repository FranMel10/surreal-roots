import { createServiceClient } from "@/lib/supabase/server";
import { mapOrderItem } from "@/lib/orders/getOrderConfirmation";
import { formatContactPhone } from "@/lib/orders/contactPhone";

const SOLD = new Set(["paid", "preparing", "ready", "completed"]);
const SKIPPED = new Set(["cancelled", "abandoned"]);

export type StoreDashboard = {
  todayLabel: string;
  sales: number;
  salesDelta: number | null;
  orders: number;
  ordersDelta: number | null;
  newCustomers: number;
  customersDelta: number | null;
  cashback: number;
  cashbackDelta: number | null;
  hours: { hour: number; total: number }[];
  topProducts: { name: string; quantity: number; total: number }[];
  recent: {
    id: string;
    customer: string;
    itemsLabel: string;
    total: number;
    status: string;
    fulfillment: string;
    place: string | null;
    contactPhone: string | null;
    createdAt: string;
  }[];
};

function dayStartIso(offsetDays: number) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/El_Salvador",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const start = new Date(`${today}T00:00:00-06:00`);
  return new Date(start.getTime() + offsetDays * 86_400_000).toISOString();
}

function svHour(iso: string) {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/El_Salvador",
      hour: "numeric",
      hourCycle: "h23",
    }).format(new Date(iso))
  );
}

function relatedName(value: unknown) {
  const row = Array.isArray(value) ? value[0] : value;
  if (!row || typeof row !== "object") return null;
  const name = (row as { name?: string | null }).name;
  return name?.trim() || null;
}

function customerName(customers: unknown) {
  const row = Array.isArray(customers) ? customers[0] : customers;
  if (!row || typeof row !== "object") return "Cliente";
  const person = row as { name?: string | null; phone_number?: string | null };
  return person.name || person.phone_number || "Cliente";
}

function sumSales(rows: { total: number | string; status: string | null }[]) {
  return rows.reduce((sum, row) => {
    if (!row.status || !SOLD.has(row.status)) return sum;
    return sum + Number(row.total);
  }, 0);
}

function countOrders(rows: { status: string | null }[]) {
  return rows.filter((row) => row.status && !SKIPPED.has(row.status)).length;
}

function percentChange(current: number, previous: number) {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

export async function getStoreDashboard(): Promise<StoreDashboard> {
  const supabase = createServiceClient();
  const todayStart = dayStartIso(0);
  const tomorrowStart = dayStartIso(1);
  const yesterdayStart = dayStartIso(-1);

  const [todayRes, yesterdayRes, recentRes, customersTodayRes, customersYesterdayRes, cashbackRes] =
    await Promise.all([
      supabase
        .from("orders")
        .select("id, total, status, created_at")
        .gte("created_at", todayStart)
        .lt("created_at", tomorrowStart),
      supabase
        .from("orders")
        .select("total, status")
        .gte("created_at", yesterdayStart)
        .lt("created_at", todayStart),
      supabase
        .from("orders")
        .select("id, total, status, fulfillment_type, contact_phone, created_at, customers(name, phone_number), locations(name)")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("customers")
        .select("id", { count: "exact", head: true })
        .gte("created_at", todayStart)
        .lt("created_at", tomorrowStart),
      supabase
        .from("customers")
        .select("id", { count: "exact", head: true })
        .gte("created_at", yesterdayStart)
        .lt("created_at", todayStart),
      supabase
        .from("cashback_transactions")
        .select("amount, created_at")
        .eq("type", "earn")
        .gte("created_at", yesterdayStart)
        .lt("created_at", tomorrowStart),
    ]);

  const todayOrders = todayRes.data ?? [];
  const yesterdayOrders = yesterdayRes.data ?? [];
  const recentOrders = recentRes.data ?? [];
  const sales = sumSales(todayOrders);
  const previousSales = sumSales(yesterdayOrders);
  const orders = countOrders(todayOrders);
  const previousOrders = countOrders(yesterdayOrders);

  const cashbackRows = cashbackRes.data ?? [];
  const todayMs = new Date(todayStart).getTime();
  const cashback = cashbackRows
    .filter((row) => new Date(row.created_at).getTime() >= todayMs)
    .reduce((sum, row) => sum + Number(row.amount), 0);
  const previousCashback = cashbackRows
    .filter((row) => new Date(row.created_at).getTime() < todayMs)
    .reduce((sum, row) => sum + Number(row.amount), 0);

  const soldTodayIds = todayOrders.filter((order) => order.status && SOLD.has(order.status)).map((order) => order.id);
  const itemOrderIds = Array.from(new Set([...soldTodayIds, ...recentOrders.map((order) => order.id)]));

  const { data: itemRows } =
    itemOrderIds.length === 0
      ? { data: [] }
      : await supabase
          .from("order_items")
          .select("order_id, quantity, unit_price, products(name)")
          .in("order_id", itemOrderIds);

  const itemsByOrder = new Map<string, ReturnType<typeof mapOrderItem>[]>();
  const productTotals = new Map<string, { quantity: number; total: number }>();

  for (const item of itemRows ?? []) {
    const mapped = mapOrderItem(item);
    const list = itemsByOrder.get(item.order_id) ?? [];
    list.push(mapped);
    itemsByOrder.set(item.order_id, list);

    if (!soldTodayIds.includes(item.order_id)) continue;
    const current = productTotals.get(mapped.productName) ?? { quantity: 0, total: 0 };
    current.quantity += mapped.quantity;
    current.total += mapped.quantity * mapped.unitPrice;
    productTotals.set(mapped.productName, current);
  }

  const hours = Array.from({ length: 14 }, (_, index) => {
    const hour = index + 8;
    const total = todayOrders
      .filter((order) => order.status && SOLD.has(order.status) && svHour(order.created_at) === hour)
      .reduce((sum, order) => sum + Number(order.total), 0);
    return { hour, total };
  });

  const newCustomers = customersTodayRes.count ?? 0;
  const previousCustomers = customersYesterdayRes.count ?? 0;

  return {
    todayLabel: new Intl.DateTimeFormat("es-SV", {
      timeZone: "America/El_Salvador",
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date()),
    sales,
    salesDelta: percentChange(sales, previousSales),
    orders,
    ordersDelta: percentChange(orders, previousOrders),
    newCustomers,
    customersDelta: percentChange(newCustomers, previousCustomers),
    cashback,
    cashbackDelta: percentChange(cashback, previousCashback),
    hours,
    topProducts: Array.from(productTotals.entries())
      .map(([name, stats]) => ({ name, ...stats }))
      .sort((a, b) => b.quantity - a.quantity || b.total - a.total)
      .slice(0, 4),
    recent: recentOrders.map((order) => {
      const items = itemsByOrder.get(order.id) ?? [];
      const itemsLabel =
        items.length === 0
          ? "Sin productos"
          : items.length === 1
            ? `${items[0].quantity}× ${items[0].productName}`
            : `${items[0].quantity}× ${items[0].productName} +${items.length - 1}`;
      return {
        id: order.id,
        customer: customerName(order.customers),
        itemsLabel,
        total: Number(order.total),
        status: order.status ?? "",
        fulfillment: order.fulfillment_type === "delivery" ? "Delivery" : "Pickup",
        place: order.fulfillment_type === "pickup" ? relatedName(order.locations) : null,
        contactPhone: order.contact_phone ? formatContactPhone(order.contact_phone) : null,
        createdAt: order.created_at,
      };
    }),
  };
}
