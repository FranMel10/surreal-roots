"use client";

import { createContext, useContext, useState, ReactNode } from "react";

type ComingSoonContextValue = {
  show: (message?: string) => void;
};

const ComingSoonContext = createContext<ComingSoonContextValue | null>(null);

const DEFAULT_MESSAGE = "Aún en construcción 🚧";

export function ComingSoonProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);

  function show(customMessage?: string) {
    setMessage(customMessage ?? DEFAULT_MESSAGE);
  }

  return (
    <ComingSoonContext.Provider value={{ show }}>
      {children}

      {message && (
        <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMessage(null)} />
          <div className="relative w-full sm:max-w-sm bg-[var(--card)] border border-[var(--border)] rounded-t-md sm:rounded-md p-6 text-center">
            <p className="font-medium mb-4">{message}</p>
            <button
              onClick={() => setMessage(null)}
              className="rounded-md bg-espresso-900 dark:bg-cream text-cream dark:text-espresso-900 px-6 py-2 text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </ComingSoonContext.Provider>
  );
}

export function useComingSoon() {
  const ctx = useContext(ComingSoonContext);
  if (!ctx) throw new Error("useComingSoon debe usarse dentro de <ComingSoonProvider>");
  return ctx;
}
