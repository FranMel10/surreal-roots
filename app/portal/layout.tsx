import { redirect } from "next/navigation";
import { getCustomerIdFromCookies } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/server";
import { ComingSoonProvider } from "@/components/portal/ComingSoonProvider";
import { Header } from "@/components/portal/Header";
import { BottomNav } from "@/components/portal/BottomNav";

function greetingForHour(hour: number): string {
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const customerId = getCustomerIdFromCookies();
  if (!customerId) redirect("/order");

  const supabase = createServiceClient();
  const { data: customer } = await supabase.from("customers").select("name").eq("id", customerId).maybeSingle();

  if (!customer) redirect("/order");

  const greeting = greetingForHour(new Date().getHours());

  return (
    <ComingSoonProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        <Header greeting={greeting} customerName={customer.name} />
        <main className="pt-[90px] pb-24">{children}</main>
        <BottomNav />
      </div>
    </ComingSoonProvider>
  );
}
