import { INSTAGRAM_URL } from "@/lib/site";

export function DeliveryNotice() {
  return (
    <p className="text-sm text-espresso-400 dark:text-espresso-100">
      Entregamos de jueves a sábado, de 10:00 a.m. a 10:00 p.m. Un delivery puede tomar hasta 48 horas
      hábiles. También podés recoger en una tienda aliada, con Francisco, o{" "}
      <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="text-clay underline">
        escribirnos en Instagram
      </a>{" "}
      si necesitás más información.
    </p>
  );
}
