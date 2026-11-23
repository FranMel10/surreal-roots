export type CatalogShot = {
  src: string;
  displayName: string;
  description?: string;
  limited?: boolean;
  badge?: string;
};

export const ELIXIR_OTONO_BLURB =
  "Nuestra mezcla de temporada. Bourbon dulce, canela, nuez moscada y jengibre. Sabores que abrazan el momento — mientras dure el lote.";

const RUBI_NAVIDENO_BLURB =
  "Notas de frutos rojos, dulzura natural y un final especiado.\nBourbon de Apaneca-Ilamatepec. Lavado, tueste medio a medio-oscuro. Libra de 454 g.";

const MENTA_LUNAR_BLURB =
  "Frescura herbal de menta, balance suave y aromático.\nBourbon de Apaneca-Ilamatepec, saborizado con menta. Lavado, tueste medio a medio-oscuro. Libra de 454 g.";

export function isSaturnalia(name: string) {
  const key = name.toLowerCase();
  return key.includes("navide") || key.includes("rubí") || key.includes("rubi") || key.includes("menta lunar");
}

export function catalogShot(name: string): CatalogShot | null {
  const key = name.toLowerCase();
  if (key.includes("navide") || key.includes("rubí") || key.includes("rubi")) {
    return {
      src: "/images/rubi-navideno-bolsa-blanca.jpg",
      displayName: "Rubí Navideño",
      description: RUBI_NAVIDENO_BLURB,
      badge: "Saturnalia",
    };
  }
  if (key.includes("menta lunar")) {
    return {
      src: "/images/menta-lunar-bolsa-blanca.jpg",
      displayName: "Menta Lunar",
      description: MENTA_LUNAR_BLURB,
      badge: "Saturnalia",
    };
  }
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
