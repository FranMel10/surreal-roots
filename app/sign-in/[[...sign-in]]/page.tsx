"use client";

import { Suspense } from "react";
import { ClerkSignInForm } from "@/components/auth/ClerkSignInForm";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] px-6 py-12 flex flex-col items-center">
      <h1 className="font-display text-2xl mb-2 text-center">Entrá con tu correo</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8 max-w-sm">
        Tu cuenta es el correo. El menú se mira sin registrarte; esto es para pedir y para tus beneficios.
      </p>
      <Suspense fallback={<p className="text-sm">Cargando…</p>}>
        <ClerkSignInForm />
      </Suspense>
    </div>
  );
}
