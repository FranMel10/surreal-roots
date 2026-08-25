"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

function VerifyContent() {
  const router = useRouter();
  const params = useSearchParams();
  const verificationId = params.get("verificationId") ?? "";
  const waLink = params.get("waLink") ?? "";
  const [status, setStatus] = useState<"waiting" | "verified">("waiting");

  useEffect(() => {
    if (!verificationId) return;

    const interval = setInterval(async () => {
      const qs = new URLSearchParams({ id: verificationId });
      const location = params.get("location");
      const address = params.get("address");
      if (location) qs.set("location", location);
      if (address) qs.set("address", address);

           const res = await fetch(`/api/auth/check-verification?${qs.toString()}`);
      const data = await res.json();
      if (data.verified) {
        setStatus("verified");
        clearInterval(interval);
        const nextPath = data.customer?.name ? "/menu" : "/order/name";
        setTimeout(() => router.push(nextPath), 800);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [verificationId, params, router]);

  return (
    <div className="max-w-xs mx-auto text-center">
      {status === "waiting" ? (
        <>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block w-full rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-3 font-medium hover:opacity-90 transition-opacity mb-4"
          >
            Verificar por WhatsApp
          </a>
          <p className="text-sm text-espresso-400 dark:text-espresso-100 animate-pulse">
            Esperando tu mensaje...
          </p>
        </>
      ) : (
        <p className="text-lg font-medium text-clay">✓ Verificado, entrando...</p>
      )}
    </div>
  );
}

export default function VerifyPage() {
  return (
    <div className="bg-[var(--bg)] text-[var(--fg)] min-h-screen px-6 py-12">
      <h1 className="font-display text-2xl mb-2 text-center">Un paso más</h1>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 text-center mb-8">
        Tocá el botón, se te va a abrir WhatsApp con un mensaje ya escrito.
        Solo tenés que darle a Enviar — no escribas nada.
      </p>
      <Suspense>
        <VerifyContent />
      </Suspense>
    </div>
  );
}
