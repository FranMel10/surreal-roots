import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { OpeningSplash } from "@/components/pwa/OpeningSplash";
import { createServiceClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin — Surreal Roots",
  manifest: "/admin.webmanifest",
  appleWebApp: {
    capable: true,
    title: "SR Admin",
    statusBarStyle: "black-translucent",
  },
};

const HIDE_BOOT = `(function () {
  var start = Date.now();
  function hide() {
    var el = document.querySelector(".sr-boot");
    if (!el || el.getAttribute("data-hiding") === "1") return;
    el.setAttribute("data-hiding", "1");
    var wait = Math.max(0, 1100 - (Date.now() - start));
    setTimeout(function () {
      el.classList.add("sr-boot-out");
      setTimeout(function () { el.remove(); }, 320);
    }, wait);
  }
  if (document.readyState === "complete") hide();
  else window.addEventListener("load", hide);
  setTimeout(hide, 4000);
})();`;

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

  return (
    <>
      <OpeningSplash />
      <script dangerouslySetInnerHTML={{ __html: HIDE_BOOT }} />
      <AdminShell pendingOrders={pendingOrders}>{children}</AdminShell>
    </>
  );
}
