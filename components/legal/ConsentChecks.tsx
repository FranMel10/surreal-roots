import Link from "next/link";

export function ConsentChecks({
  terms,
  marketing,
  onTerms,
  onMarketing,
}: {
  terms: boolean;
  marketing: boolean;
  onTerms: (value: boolean) => void;
  onMarketing: (value: boolean) => void;
}) {
  return (
    <div className="grid gap-3 text-sm">
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1"
          checked={terms}
          onChange={(e) => onTerms(e.target.checked)}
        />
        <span>
          He leído y acepto los{" "}
          <Link href="/terminos" className="text-clay underline">
            Términos y Condiciones
          </Link>{" "}
          y la{" "}
          <Link href="/privacidad" className="text-clay underline">
            Política de Privacidad
          </Link>{" "}
          de Surreal Roots Coffee.
        </span>
      </label>
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          className="mt-1"
          checked={marketing}
          onChange={(e) => onMarketing(e.target.checked)}
        />
        <span>Deseo recibir promociones, novedades y beneficios de Surreal Roots Coffee.</span>
      </label>
      <p className="text-xs text-espresso-400 dark:text-espresso-100">
        El aviso de promociones es opcional. No hace falta marcarlo para crear la cuenta ni para pedir.
      </p>
    </div>
  );
}
