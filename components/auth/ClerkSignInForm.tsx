"use client";

import { SignIn, useAuth } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { ContinueSession } from "@/components/auth/ContinueSession";
import { appRedirectPath } from "@/lib/auth/appRedirectPath";
import { clerkAppearance } from "@/lib/auth/clerkAppearance";

export function ClerkSignInForm() {
  const raw = useSearchParams().get("redirect_url");
  const origin = typeof window === "undefined" ? "http://localhost:3000" : window.location.origin;
  const redirect = appRedirectPath(raw, origin);
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <p className="text-sm text-center">Cargando el acceso…</p>;
  }

  if (isSignedIn) {
    return <ContinueSession />;
  }

  return (
    <SignIn
      routing="path"
      path="/sign-in"
      signUpUrl="/sign-up"
      forceRedirectUrl={redirect}
      appearance={clerkAppearance}
    />
  );
}
