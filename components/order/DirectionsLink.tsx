"use client";

function isInstalledApp() {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches || Boolean(nav.standalone);
}

export function DirectionsLink({ href, className }: { href: string; className?: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      onClick={(event) => {
        // En la app instalada, target=_blank le pasa a Safari una dirección que no puede abrir.
        if (!isInstalledApp()) return;
        event.preventDefault();
        window.location.assign(href);
      }}
    >
      Cómo llegar
    </a>
  );
}
