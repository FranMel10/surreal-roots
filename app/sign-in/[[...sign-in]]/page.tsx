"use client";

import { Suspense } from "react";
import { ClerkSignInForm } from "@/components/auth/ClerkSignInForm";

export default function SignInPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--fg)] px-6 py-12 flex flex-col items-center">
      <h1 className="font-display text-2xl mb-2 text-center">Entrá con tu correo</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8 max-w-sm">
        Tu cuenta es el correo. El menú se mira sin registrarte; esto es para pedir y para tus beneficios.
      </p>
      {configured ? (
        <Suspense fallback={<p className="text-sm">Cargando…</p>}>
          <ClerkSignInForm />
        </Suspense>
      ) : (
        <p className="text-sm text-center max-w-sm">
          El acceso con correo no está configurado en este servidor. En Vercel hay que agregar{" "}
          <code>NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code> y <code>CLERK_SECRET_KEY</code>.
        </p>
      )}
    </div>
  );
}
