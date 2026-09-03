"use client";

import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { EmailCodeSignUp } from "@/components/auth/EmailCodeSignUp";
import { ContinueSession } from "@/components/auth/ContinueSession";
import { appRedirectPath } from "@/lib/auth/appRedirectPath";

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

  return <EmailCodeSignUp redirectUrl={redirect} />;
}
