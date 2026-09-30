export type CatalogShot = {
  src: string;
  displayName: string;
  description?: string;
  limited?: boolean;
};

export const ELIXIR_OTONO_BLURB =
  "Nuestra mezcla de temporada. Bourbon dulce, canela, nuez moscada y jengibre. Sabores que abrazan el momento — mientras dure el lote.";

export function catalogShot(name: string): CatalogShot | null {
  const key = name.toLowerCase();
  if (key.includes("temporada") || key.includes("elixir") || key.includes("otoño") || key.includes("otono")) {
    return {
      src: "/images/elixir-otono-hero.png",
      displayName: "Elixir de Otoño",
      description: ELIXIR_OTONO_BLURB,
      limited: true,
    };
  }
  if (key.includes("pacamara")) {
    return { src: "/images/libra-pacamara-label.png", displayName: "Café Pacamara" };
  }
  if (key.includes("clásico") || key.includes("clasico")) {
    return { src: "/images/libra-clasico-label.png", displayName: "Café Clásico" };
  }
  if (key.includes("prensa")) {
    return { src: "/images/prensa-francesa.jpg", displayName: "Prensa francesa" };
  }
  return null;
}

export function productDisplayName(name: string) {
  return catalogShot(name)?.displayName ?? name;
}

export function productImageSrc(name: string, fallback: string | null) {
  return catalogShot(name)?.src ?? fallback;
}
