"use client";

import { SignUp, useAuth } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { ContinueSession } from "@/components/auth/ContinueSession";
import { appRedirectPath } from "@/lib/auth/appRedirectPath";
import { clerkAppearance } from "@/lib/auth/clerkAppearance";

export function ClerkSignUpForm() {
  const raw = useSearchParams().get("redirect_url");
  const origin = typeof window === "undefined" ? "http://localhost:3000" : window.location.origin;
  const redirect = appRedirectPath(raw, origin);
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <p className="text-sm text-center">Cargando el registro…</p>;
  }

  if (isSignedIn) {
    return <ContinueSession />;
  }

  return (
    <SignUp
      routing="path"
      path="/sign-up"
      signInUrl="/sign-in"
      forceRedirectUrl={redirect}
      appearance={clerkAppearance}
    />
  );
}
