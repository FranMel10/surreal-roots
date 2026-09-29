"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function LandingPwa() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      ("standalone" in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    if (standalone) {
      setInstalled(true);
      return;
    }
    function onPrompt(event: Event) {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    }
    function onInstalled() {
      setInstalled(true);
      setDeferred(null);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return null;

  return (
    <section className="px-4 sm:px-6 py-12 sm:py-16 max-w-4xl mx-auto">
      <div className="sr-lift rounded-[24px] border border-[var(--border)] bg-[var(--card)] overflow-hidden">
        <div className="grid sm:grid-cols-2 items-center">
          <div className="relative aspect-[4/5] sm:aspect-auto sm:min-h-[320px] bg-espresso-900">
            <Image
              src="/images/pwa-install-phone.png"
              alt="Celular con Surreal Roots en la pantalla de inicio, sin descargar de una tienda"
              fill
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-clay text-xs uppercase tracking-[0.22em] mb-2">En tu celular</p>
            <h2 className="font-display text-2xl sm:text-3xl mb-2">Llevate Surreal Roots al inicio</h2>
            <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-5">
              No hace falta App Store ni Google Play. La abrís en el navegador, la agregás al inicio, y se
              siente como una app. Así vamos camino a las tiendas.
            </p>
            {deferred ? (
              <button
                type="button"
                onClick={async () => {
                  await deferred.prompt();
                  await deferred.userChoice.catch(() => null);
                  setDeferred(null);
                }}
                className="sr-press mb-4 rounded-full bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-2.5 text-sm font-medium"
              >
                Agregar a inicio
              </button>
            ) : null}
            <ul className="text-sm grid gap-2 text-espresso-400 dark:text-espresso-100">
              <li>
                <span className="font-medium text-[var(--fg)]">iPhone:</span> Safari → Compartir → Agregar a
                pantalla de inicio.
              </li>
              <li>
                <span className="font-medium text-[var(--fg)]">Android:</span> Chrome → menú ⋮ → Instalar app.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
