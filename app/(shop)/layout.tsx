import { CartProvider } from "@/lib/cart/CartContext";
import { CartWidget } from "@/components/cart/CartWidget";
import { SiteHeader } from "@/components/home/SiteHeader";
import { BottomNav } from "@/components/portal/BottomNav";
import { SiteFooter } from "@/components/legal/SiteFooter";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] pb-[calc(env(safe-area-inset-bottom)+7.5rem)]">
        <SiteHeader compact />
        {children}
        <SiteFooter compact />
        <CartWidget />
        <BottomNav />
      </div>
    </CartProvider>
  );
}
