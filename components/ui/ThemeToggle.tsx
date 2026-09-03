"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("theme");
    const prefersDark = stored === "dark";
    setIsDark(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
  }, []);

  function toggle() {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }

  return (
    <button
      onClick={toggle}
      aria-label="Cambiar tema"
      className="rounded-sm border border-[var(--border)] px-2.5 py-1.5 text-xs sm:text-sm text-[var(--fg)] hover:bg-espresso-50 dark:hover:bg-espresso-900 transition-colors"
    >
      {isDark ? "☀ Claro" : "● Oscuro"}
    </button>
  );
}
