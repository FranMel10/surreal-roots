import { CartProvider } from "@/lib/cart/CartContext";
import { CartWidget } from "@/components/cart/CartWidget";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        {children}
        <CartWidget />
      </div>
    </CartProvider>
  );
}
