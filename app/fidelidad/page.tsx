import Link from "next/link";
import { LegalArticle } from "@/components/legal/LegalArticle";

export default function FidelidadPage() {
  return (
    <LegalArticle title="Programa de fidelidad">
      <p>
        Los beneficios de Surreal Roots son palancas distintas. No se mezclan ni se cambian una por otra.
      </p>
      <h2>15% en la primera libra</h2>
      <p>Una vez por cliente, en la primera libra del menú. El servidor comprueba si ya se usó.</p>
      <h2>Cashback</h2>
      <p>
        Es saldo en dólares que se acredita según la regla vigente y se puede aplicar en un pedido
        posterior. No es el descuento de la primera libra. El monto lo calcula el servidor con el saldo
        real de la cuenta.
      </p>
      <h2>Puntos y premios</h2>
      <p>
        Los puntos se canjean por recompensas publicadas en el portal. Un código de premio se valida en el
        local o en el comercio aliado, según el premio.
      </p>
      <h2>Ruleta</h2>
      <p>
        Se puede girar una vez cada 24 horas. El resultado se decide en el servidor y cada giro queda
        registrado. No se puede elegir ni repetir el premio desde el navegador. Los premios mayores son
        excepcionales y están sujetos a disponibilidad.
      </p>
      <h2>Promociones</h2>
      <p>
        Enterarse de novedades por mensaje es opcional y se acepta aparte de los{" "}
        <Link href="/terminos">Términos y Condiciones</Link>. Surreal Roots puede ajustar este programa.
      </p>
    </LegalArticle>
  );
}
