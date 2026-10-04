import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentCustomerId } from "@/lib/customer";
import { Header } from "@/components/portal/Header";
import { BottomNav } from "@/components/portal/BottomNav";
import { OpeningSplash } from "@/components/pwa/OpeningSplash";

function redirectToSignIn(next: string): never {
  redirect(`/sign-in?redirect_url=${encodeURIComponent(next)}`);
}

export const dynamic = "force-dynamic";

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<OpeningSplash />}>
      <PortalFrame>{children}</PortalFrame>
    </Suspense>
  );
}

async function PortalFrame({ children }: { children: React.ReactNode }) {
  const customerId = await getCurrentCustomerId();
  if (!customerId) redirectToSignIn("/portal");

  return (
    <div className="sr-app min-h-dvh">
      <Header />
      <main className="pt-[calc(env(safe-area-inset-top)+4.25rem)] pb-[calc(env(safe-area-inset-bottom)+5.5rem)]">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
