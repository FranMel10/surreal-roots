"use client";

import { Suspense } from "react";
import { ClerkSignUpForm } from "@/components/auth/ClerkSignUpForm";

export default function SignUpPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] px-6 py-12 flex flex-col items-center">
      <h1 className="font-display text-2xl mb-2 text-center">Afiliate a Surreal Roots</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8 max-w-sm">
        Es gratis. Creás tu cuenta con el correo y, al guardar nombre y cumpleaños, sale el café de feria.
      </p>
      {configured ? (
        <Suspense fallback={<p className="text-sm">Cargando…</p>}>
          <ClerkSignUpForm />
        </Suspense>
      ) : (
        <p className="text-sm text-center max-w-sm">
          El registro no está configurado en este servidor. En Vercel hay que agregar{" "}
          <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> y <code>CLERK_SECRET_KEY</code>.
        </p>
      )}
    </div>
  );
}
