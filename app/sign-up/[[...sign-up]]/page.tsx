"use client";

import { Suspense } from "react";
import { ClerkSignUpForm } from "@/components/auth/ClerkSignUpForm";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] px-6 py-12 flex flex-col items-center">
      <h1 className="font-display text-2xl mb-2 text-center">Afiliate a Surreal Roots</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8 max-w-sm">
        Es gratis. Creás tu cuenta con el correo y desde ahí se abren cashback, puntos y el café de feria.
      </p>
      <Suspense fallback={<p className="text-sm">Cargando…</p>}>
        <ClerkSignUpForm />
      </Suspense>
    </div>
  );
}
