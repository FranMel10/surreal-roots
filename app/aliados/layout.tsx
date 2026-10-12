import { SiteHeader } from "@/components/home/SiteHeader";
import { SiteFooter } from "@/components/legal/SiteFooter";

// /aliados es pública a propósito: los aliados comparten el link y sus
// clientes ven el directorio sin registrarse. Por eso no reusa el layout de
// (shop) ni el de /portal, que redirigen a /order si no hay sesión.
export default function AliadosLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="dark sr-aliados min-h-screen bg-[var(--bg)] text-[var(--fg)]">
      <SiteHeader showTheme={false} />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
