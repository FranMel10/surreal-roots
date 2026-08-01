import { getCustomerIdFromCookies } from "@/lib/session";
import { createServiceClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/portal/LogoutButton";

export default async function PortalPerfilPage() {
  const customerId = getCustomerIdFromCookies()!;
  const supabase = createServiceClient();
  const { data: customer } = await supabase
    .from("customers")
    .select("name, phone_number")
    .eq("id", customerId)
    .single();

  return (
    <div className="px-6 max-w-md mx-auto">
      <h1 className="font-display text-2xl mb-6">Tu perfil</h1>

      <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 mb-6">
        <div className="w-14 h-14 rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 flex items-center justify-center font-display text-xl mb-4">
          {customer?.name?.[0]?.toUpperCase() ?? "S"}
        </div>
        <p className="font-medium">{customer?.name ?? "Sin nombre registrado"}</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">{customer?.phone_number}</p>
      </div>

      <LogoutButton />
    </div>
  );
}
