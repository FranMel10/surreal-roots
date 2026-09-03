"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { EmailCodeSignIn } from "@/components/auth/EmailCodeSignIn";
import { EmailCodeSignUp } from "@/components/auth/EmailCodeSignUp";
import { ContinueSession } from "@/components/auth/ContinueSession";
import { appRedirectPath } from "@/lib/auth/appRedirectPath";

export function ClerkSignInForm() {
  const raw = useSearchParams().get("redirect_url");
  const origin = typeof window === "undefined" ? "http://localhost:3000" : window.location.origin;
  const redirect = appRedirectPath(raw, origin);
  const { isLoaded, isSignedIn } = useAuth();
  const [signUpEmail, setSignUpEmail] = useState<string | null>(null);

  if (!isLoaded) {
    return <p className="text-sm text-center">Cargando el acceso…</p>;
  }

  if (isSignedIn) {
    return <ContinueSession />;
  }

  if (signUpEmail !== null) {
    return (
      <div className="w-full max-w-md grid gap-3">
        <p className="text-sm text-center">Ese correo es nuevo. Te creamos la cuenta con un código.</p>
        <EmailCodeSignUp redirectUrl={redirect} initialEmail={signUpEmail} />
      </div>
    );
  }

  return <EmailCodeSignIn redirectUrl={redirect} onNeedSignUp={setSignUpEmail} />;
}
