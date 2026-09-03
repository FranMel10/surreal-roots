"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { appRedirectPath } from "@/lib/auth/appRedirectPath";

export function ContinueSession() {
  const raw = useSearchParams().get("redirect_url");
  const href = useMemo(
    () => appRedirectPath(raw, typeof window === "undefined" ? "http://localhost:3000" : window.location.origin),
    [raw]
  );

  return (
    <div className="w-full max-w-md text-center grid gap-3">
      <p className="text-sm">Ya tenés sesión.</p>
      <a
        href={href}
        className="block rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium"
        onClick={(e) => {
          e.preventDefault();
          window.location.assign(href);
        }}
      >
        Continuar
      </a>
    </div>
  );
}
