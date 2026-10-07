"use client";

import { useEffect, useState } from "react";
import { SignUp, useAuth } from "@clerk/nextjs";
import { useSearchParams } from "next/navigation";
import { ContinueSession } from "@/components/auth/ContinueSession";
import { ConsentChecks } from "@/components/legal/ConsentChecks";
import { appRedirectPath } from "@/lib/auth/appRedirectPath";
import { clerkAppearance } from "@/lib/auth/clerkAppearance";

const CONSENT_COOKIE = "sr_signup_consent";

function readStoredConsent() {
  if (typeof document === "undefined") return { terms: false, marketing: false };
  const row = document.cookie.split("; ").find((part) => part.startsWith(`${CONSENT_COOKIE}=`));
  if (!row) return { terms: false, marketing: false };
  try {
    const parsed = JSON.parse(decodeURIComponent(row.slice(CONSENT_COOKIE.length + 1))) as {
      terms?: boolean;
      marketing?: boolean;
    };
    return { terms: parsed.terms === true, marketing: parsed.marketing === true };
  } catch {
    return { terms: false, marketing: false };
  }
}

export function ClerkSignUpForm() {
  const raw = useSearchParams().get("redirect_url");
  const origin = typeof window === "undefined" ? "http://localhost:3000" : window.location.origin;
  const redirect = appRedirectPath(raw, origin);
  const { isLoaded, isSignedIn } = useAuth();
  const [terms, setTerms] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = readStoredConsent();
    setTerms(stored.terms);
    setMarketing(stored.marketing);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (!terms) {
      document.cookie = `${CONSENT_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
      return;
    }
    const value = encodeURIComponent(JSON.stringify({ terms: true, marketing }));
    document.cookie = `${CONSENT_COOKIE}=${value}; Path=/; Max-Age=86400; SameSite=Lax`;
  }, [ready, terms, marketing]);

  if (!isLoaded) {
    return <p className="text-sm text-center">Cargando el registro…</p>;
  }

  if (isSignedIn) {
    return <ContinueSession />;
  }

  return (
    <div className="w-full max-w-md grid gap-6">
      <ConsentChecks
        terms={terms}
        marketing={marketing}
        onTerms={setTerms}
        onMarketing={setMarketing}
      />
      {terms ? (
        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          forceRedirectUrl={redirect}
          appearance={clerkAppearance}
        />
      ) : (
        <p className="text-sm text-center text-espresso-400 dark:text-espresso-100">
          Marcá los términos para crear la cuenta. Las promociones quedan aparte.
        </p>
      )}
    </div>
  );
}
