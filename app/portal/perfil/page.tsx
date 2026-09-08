import { redirect } from "next/navigation";
import { getCurrentCustomerId } from "@/lib/customer";
import { createServiceClient } from "@/lib/supabase/server";
import { LogoutButton } from "@/components/portal/LogoutButton";
import { ProfileForm } from "@/components/portal/ProfileForm";
import { WelcomeCoffeeCard } from "@/components/portal/WelcomeCoffeeCard";
import { PwaInstallCard } from "@/components/portal/PwaInstallCard";
import { CashbackHistory } from "@/components/portal/CashbackHistory";
import { BirthdayCouponCard } from "@/components/portal/BirthdayCouponCard";
import { getWelcomeCoffee } from "@/lib/welcome/fairCoffee";
import { ensureBirthdayCoupon } from "@/lib/birthday/coupon";
import { loadLifetimePoints, resolveLevel } from "@/lib/levels";
import { LevelCard } from "@/components/portal/LevelCard";

export default async function PortalPerfilPage() {
  const customerId = await getCurrentCustomerId();
  if (!customerId) redirect("/sign-in?redirect_url=/portal/perfil");
  const supabase = createServiceClient();
  const [{ data: customer }, welcome, birthday, { data: transactions }, lifetimePoints] = await Promise.all([
    supabase.from("customers").select("name, phone_number, birthday, email").eq("id", customerId).single(),
    getWelcomeCoffee(supabase, customerId),
    ensureBirthdayCoupon(supabase, customerId),
    supabase
      .from("cashback_transactions")
      .select("id, type, amount, created_at")
      .eq("customer_id", customerId)
      .order("created_at", { ascending: false })
      .limit(20),
    loadLifetimePoints(supabase, customerId),
  ]);
  const level = resolveLevel(lifetimePoints);

  return (
    <div className="px-6 max-w-md mx-auto">
      <h1 className="font-display text-2xl mb-6">Tu perfil</h1>

      <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 mb-6">
        <div className="w-14 h-14 rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 flex items-center justify-center font-display text-xl mb-4">
          {customer?.name?.[0]?.toUpperCase() ?? "S"}
        </div>
        <p className="font-medium">{customer?.name ?? "Sin nombre registrado"}</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">{customer?.email ?? customer?.phone_number}</p>
      </div>

      <div className="mb-6">
        <LevelCard progress={level} />
      </div>

      <ProfileForm
        name={customer?.name ?? ""}
        birthday={customer?.birthday ?? null}
        phone={customer?.phone_number ?? null}
      />

      {welcome ? (
        <WelcomeCoffeeCard code={welcome.code} redeemedAt={welcome.redeemedAt} />
      ) : (
        <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-6">
          Guardá nombre y cumpleaños para recibir el código de café de la feria.
        </p>
      )}

      {birthday ? (
        <BirthdayCouponCard
          code={birthday.code}
          redeemedAt={birthday.redeemedAt}
          expired={birthday.expired}
        />
      ) : null}

      <CashbackHistory transactions={transactions ?? []} />

      <PwaInstallCard />

      <LogoutButton />
    </div>
  );
}
