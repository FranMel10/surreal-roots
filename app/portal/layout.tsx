import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { ComingSoonProvider } from "@/components/portal/ComingSoonProvider";
import { Header } from "@/components/portal/Header";
import { BottomNav } from "@/components/portal/BottomNav";

function greetingForHour(hour: number): string {
  if (hour < 12) return "Buenos días";
  if (hour < 19) return "Buenas tardes";
  return "Buenas noches";
}

function redirectToSignIn(next: string): never {
  const h = headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? "http";
  redirect(`${proto}://${host}/sign-in?redirect_url=${encodeURIComponent(next)}`);
}

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const customerId = await getCurrentCustomerId();
  if (!customerId && !auth().userId) {
    redirectToSignIn("/portal");
  }

  let customerName: string | null = null;
  if (customerId) {
    const supabase = createServiceClient();
    const { data: customer } = await supabase.from("customers").select("name").eq("id", customerId).maybeSingle();
    customerName = customer?.name ?? null;
  }

  const greeting = greetingForHour(new Date().getHours());

  return (
    <ComingSoonProvider>
      <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)]">
        <Header greeting={greeting} customerName={customerName} />
        <main className="pt-[90px] pb-24">{children}</main>
        <BottomNav />
      </div>
    </ComingSoonProvider>
  );
}
