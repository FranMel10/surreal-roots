"use client";

import { useEffect } from "react";

const SELECTOR = ".sr-press, .sr-lift";

export function TouchPress() {
  useEffect(() => {
    function down(event: PointerEvent) {
      const el = (event.target as Element | null)?.closest?.(SELECTOR);
      if (el) el.classList.add("is-pressed");
    }

    function up() {
      document.querySelectorAll(".is-pressed").forEach((el) => el.classList.remove("is-pressed"));
    }

    document.addEventListener("pointerdown", down, { passive: true });
    document.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointercancel", up, { passive: true });
    window.addEventListener("blur", up);

    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
      document.removeEventListener("pointercancel", up);
      window.removeEventListener("blur", up);
    };
  }, []);

  return null;
}
