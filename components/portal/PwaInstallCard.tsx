"use client";

import { useEffect, useState } from "react";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

export function PwaInstallCard() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [prompting, setPrompting] = useState(false);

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

  async function install() {
    if (!deferred) return;
    setPrompting(true);
    await deferred.prompt();
    await deferred.userChoice.catch(() => null);
    setPrompting(false);
    setDeferred(null);
  }

  if (installed) {
    return (
      <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 mb-6">
        <p className="font-medium mb-1">App instalada</p>
        <p className="text-sm text-espresso-400 dark:text-espresso-100">
          Ya la tenés en el inicio. El menú, el perfil y el café de feria viven acá.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-[var(--border)] bg-[var(--card)] p-5 mb-6">
      <p className="font-medium mb-1">Instalar la app</p>
      <p className="text-sm text-espresso-400 dark:text-espresso-100 mb-3">
        Así la tenés en el inicio, como una app, sin App Store.
      </p>
      {deferred ? (
        <button
          type="button"
          onClick={install}
          disabled={prompting}
          className="mb-3 rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-4 py-2 text-sm font-medium disabled:opacity-50"
        >
          {prompting ? "Instalando..." : "Agregar a inicio"}
        </button>
      ) : null}
      <ul className="text-sm grid gap-2">
        <li>
          <span className="font-medium">iPhone:</span> en Safari, tocá Compartir y después “Agregar a
          pantalla de inicio”.
        </li>
        <li>
          <span className="font-medium">Android:</span>{" "}
          {deferred
            ? "tocá el botón de arriba, o el menú ⋮ de Chrome y “Instalar app”."
            : "en Chrome, menú ⋮ y “Instalar app” o “Agregar a pantalla principal”."}
        </li>
      </ul>
    </div>
  );
}
