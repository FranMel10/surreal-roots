import { redirect } from "next/navigation";
import { CartProvider } from "@/lib/cart/CartContext";
import { CartWidget } from "@/components/cart/CartWidget";
import { getCustomerIdFromCookies, getOrderContextFromCookies } from "@/lib/session";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  const customerId = getCustomerIdFromCookies();
  const orderContext = getOrderContextFromCookies();

  if (!customerId || !orderContext) {
    redirect("/order");
  }

  return (
    <CartProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        {children}
        <CartWidget />
      </div>
    </CartProvider>
  );
}
