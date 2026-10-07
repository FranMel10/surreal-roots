import { LegalArticle } from "@/components/legal/LegalArticle";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/site";

export default function ContactoPage() {
  return (
    <LegalArticle title="Contacto">
      <p>Surreal Roots Coffee · El Salvador</p>
      <ul>
        <li>
          Correo: <a href="mailto:franciscoasurreal@gmail.com">franciscoasurreal@gmail.com</a>
        </li>
        <li>
          Instagram:{" "}
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">
            {INSTAGRAM_HANDLE}
          </a>
        </li>
        <li>Privacidad, pedidos, cambios y afiliados: los mismos canales.</li>
      </ul>
      <p>
        Delivery de jueves a sábado, de 10:00 a.m. a 10:00 p.m. Si tu pedido necesita otra coordinación,
        escribinos por Instagram.
      </p>
    </LegalArticle>
  );
}
