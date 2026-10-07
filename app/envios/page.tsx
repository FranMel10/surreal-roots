import Link from "next/link";
import { LegalArticle } from "@/components/legal/LegalArticle";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";

export default function EnviosPage() {
  return (
    <LegalArticle title="Envíos y delivery">
      <h2>Días y horario</h2>
      <p>Las entregas a domicilio se hacen de jueves a sábado, de 10:00 a.m. a 10:00 p.m.</p>
      <h2>Tiempo</h2>
      <p>
        Un pedido con delivery puede tomar hasta 48 horas hábiles desde que el pago queda confirmado. Si
        el pedido entra fuera de esa ventana, sale en el siguiente turno de jueves a sábado.
      </p>
      <h2>Otras formas de recibirlo</h2>
      <ul>
        <li>Retiro en una tienda aliada, en el horario de ese local.</li>
        <li>Recoger con Francisco: te escribimos para cuadrar el lugar y la hora.</li>
        <li>
          Si necesitás otra coordinación, escribinos en{" "}
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            Instagram {INSTAGRAM_HANDLE}
          </a>
          .
        </li>
      </ul>
      <p>
        Al pedir delivery se pide un teléfono de contacto y la dirección. En pickup también se pide teléfono
        para avisar cuando está listo. Más información en <Link href="/contacto">Contacto</Link>.
      </p>
    </LegalArticle>
  );
}
