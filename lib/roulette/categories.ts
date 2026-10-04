export const FACT_CATEGORY_LABEL: Record<string, string> = {
  cafe: "Café",
  arte: "Arte",
  psicologia: "Psicología",
  musica: "Música",
  historia: "Historia",
  cine: "Cine",
  salvador: "El Salvador",
  misterio: "Misterios",
  tecnologia: "Tecnología",
  mente: "Mente",
  universo: "Universo",
  viajes: "Viajes",
  emprendimiento: "Emprendimiento",
};

export function splitFactBody(body: string): { text: string; question: string | null } {
  const chunks = body.trim().split(/\n\n+/);
  const last = chunks[chunks.length - 1]?.trim() ?? "";
  if (chunks.length > 1 && last.startsWith("¿") && last.endsWith("?")) {
    return { text: chunks.slice(0, -1).join("\n\n"), question: last };
  }
  return { text: body.trim(), question: null };
}
