import { AdminShell } from "@/components/admin/AdminShell";
import { createServiceClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let pendingOrders = 0;

  try {
    const supabase = createServiceClient();
    const { count } = await supabase
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending_payment");
    pendingOrders = count ?? 0;
  } catch {
    pendingOrders = 0;
  }

  return <AdminShell pendingOrders={pendingOrders}>{children}</AdminShell>;
}
