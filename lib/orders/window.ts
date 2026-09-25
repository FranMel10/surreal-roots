export const CUSTOMER_ORDERS_WINDOW_DAYS = 3;

export function customerOrdersSinceIso(now = new Date()): string {
  const since = new Date(now.getTime() - CUSTOMER_ORDERS_WINDOW_DAYS * 24 * 60 * 60 * 1000);
  return since.toISOString();
}

export function isWithinCustomerOrdersWindow(createdAt: string, now = new Date()): boolean {
  return new Date(createdAt).getTime() >= now.getTime() - CUSTOMER_ORDERS_WINDOW_DAYS * 24 * 60 * 60 * 1000;
}

export function isResumableOrderStatus(status: string): boolean {
  return status === "pending_payment" || status === "abandoned";
}
