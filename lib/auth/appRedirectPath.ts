const FALLBACK = "/portal/perfil";

function isAuthPath(pathname: string) {
  return (
    pathname === "/sign-in" ||
    pathname.startsWith("/sign-in/") ||
    pathname === "/sign-up" ||
    pathname.startsWith("/sign-up/")
  );
}

/** Destino interno seguro. Evita quedarse en /sign-in si Clerk anidó el redirect. */
export function appRedirectPath(raw: string | null | undefined, origin: string): string {
  let current = raw?.trim() || FALLBACK;

  for (let i = 0; i < 6; i++) {
    let pathname = "";
    let search = "";
    try {
      if (current.startsWith("/")) {
        const url = new URL(current, origin);
        pathname = url.pathname;
        search = url.search;
      } else {
        const url = new URL(current);
        if (url.origin !== origin) return FALLBACK;
        pathname = url.pathname;
        search = url.search;
      }
    } catch {
      return FALLBACK;
    }

    if (isAuthPath(pathname)) {
      const nested = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search).get("redirect_url");
      if (!nested) return FALLBACK;
      current = nested;
      continue;
    }

    return `${pathname}${search}`;
  }

  return FALLBACK;
}
