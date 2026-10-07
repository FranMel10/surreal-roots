import Link from "next/link";
import { LegalArticle } from "@/components/legal/LegalArticle";

export default function DevolucionesPage() {
  return (
    <LegalArticle title="Cambios, devoluciones y reembolsos">
      <p>
        El café es un producto de consumo. Por eso un cambio o un reembolso se revisa caso por caso, no es
        automático al pagar.
      </p>
      <h2>Antes de que el pedido se prepare</h2>
      <p>
        Si el pago todavía no se confirmó, el pedido se puede cancelar desde el checkout y el cashback
        apartado vuelve a la billetera. Si ya se pagó y todavía no se preparó, hay que escribir de inmediato por{" "}
        <Link href="/contacto">Contacto</Link> o por Instagram.
      </p>
      <h2>Pedido entregado o retirado</h2>
      <p>
        Si llegó incompleto, dañado o no es lo que se pidió, hay que avisarlo con el número de orden. Surreal
        Roots puede reponer el producto o revisar un reembolso del monto pagado por Wompi. No se reembolsa
        un beneficio promocional ya consumido, como el 15% de la primera libra o un premio de la ruleta ya
        entregado.
      </p>
      <h2>Lo que no cubre</h2>
      <ul>
        <li>Un cambio de opinión después de que el café salió a entrega o se retiró.</li>
        <li>Una dirección incompleta que impidió la entrega, si no se corrigió a tiempo.</li>
        <li>El número de la tarjeta: ese dato no lo guarda Surreal Roots. El reembolso, si procede, vuelve por el mismo medio de pago.</li>
      </ul>
    </LegalArticle>
  );
}
