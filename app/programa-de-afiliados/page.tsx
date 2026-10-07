import Link from "next/link";
import { LegalArticle } from "@/components/legal/LegalArticle";

export default function ProgramaAfiliadosPage() {
  return (
    <LegalArticle title="Programa de afiliados">
      <p>
        Surreal Roots busca que una cafetería, una tienda, un negocio pequeño o un emprendedor independiente
        pueda sumarse a la red: café, tecnología y negocios locales.
      </p>
      <h2>Dos caminos</h2>
      <ul>
        <li>
          <strong>Local.</strong> Un negocio donde el café de Surreal Roots pueda estar o retirarse.
        </li>
        <li>
          <strong>Vendedor asociado.</strong> Alguien que recomienda la marca y quiere conocer la comisión
          por los pedidos que entren con su referido.
        </li>
      </ul>
      <h2>Cómo se pide información</h2>
      <p>
        El formulario de <Link href="/afiliate#sumate">Afiliate</Link> envía nombre, correo, teléfono y el
        mensaje a franciscoasurreal@gmail.com. Esos datos se usan solo para responder la solicitud. Enviar
        el formulario no obliga a Surreal Roots a aceptar la alianza ni fija una comisión: eso se acuerda
        por escrito si la solicitud sigue.
      </p>
      <p>
        Los comercios que ya están en la red aparecen en <Link href="/aliados">Aliados</Link>. Crear una
        cuenta de cliente en la app es otra cosa: sirve para pedir y para los beneficios, y se explica en{" "}
        <Link href="/afiliate">Afiliate</Link>.
      </p>
    </LegalArticle>
  );
}
