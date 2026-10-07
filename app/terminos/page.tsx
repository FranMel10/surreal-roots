import Link from "next/link";
import { LegalArticle } from "@/components/legal/LegalArticle";

export default function TerminosPage() {
  return (
    <LegalArticle title="Términos y Condiciones">
      <p>
        Al crear una cuenta o confirmar un pedido en Surreal Roots Coffee, la persona declara haber leído
        y aceptado estos Términos y Condiciones y la <Link href="/privacidad">Política de Privacidad</Link>.
        El menú puede verse sin cuenta. Pedir y usar beneficios requiere registro con correo o con Google.
      </p>

      <h2>1. La cuenta</h2>
      <p>
        La cuenta vive en el correo. La persona es responsable de ese acceso. Surreal Roots no guarda la
        contraseña en su propia base: el inicio de sesión lo administra el proveedor de autenticación.
      </p>

      <h2>2. Pedidos y precios</h2>
      <p>
        Los precios y la disponibilidad pueden cambiar. El total, el 15% de la primera libra y el cashback
        aplicable los calcula el servidor a partir del catálogo. Un monto enviado desde el navegador no
        define el precio ni el saldo.
      </p>
      <p>
        El pago lo procesa Wompi. Surreal Roots no almacena el número completo de la tarjeta. Un pedido
        queda pagado cuando el proveedor confirma la transacción, no cuando el navegador lo declara.
      </p>

      <h2>3. Entrega y retiro</h2>
      <p>
        El delivery se realiza de jueves a sábado, de 10:00 a.m. a 10:00 p.m., y puede tomar hasta 48 horas
        hábiles. También se puede recoger en una tienda aliada o con Francisco, según las opciones que
        muestre el pedido. Más detalle en <Link href="/envios">Envíos y delivery</Link>.
      </p>

      <h2>4. Beneficios</h2>
      <p>
        Puntos, cashback, el 15% de la primera libra, el café de bienvenida y la ruleta son promociones de
        la casa, con reglas distintas. No se sustituyen entre sí. Surreal Roots puede modificarlos o
        retirarlos. La ruleta se resuelve en el servidor, una vez cada 24 horas, y cada giro queda
        registrado. El detalle está en el <Link href="/fidelidad">Programa de fidelidad</Link>.
      </p>

      <h2>5. Afiliados</h2>
      <p>
        Quien quiera sumar un local o vender como asociado puede solicitar información. Esa solicitud no
        crea por sí sola un contrato de comisión. Ver el{" "}
        <Link href="/programa-de-afiliados">Programa de afiliados</Link>.
      </p>

      <h2>6. Promociones</h2>
      <p>
        Recibir promociones, novedades y beneficios es opcional y se acepta en una casilla distinta de
        estos términos. Se puede pedir dejar de recibirlos por <Link href="/contacto">Contacto</Link>.
      </p>

      <h2>7. Uso aceptable</h2>
      <p>
        No está permitido abusar de la plataforma, manipular precios, premios o pagos, crear cuentas
        falsas para repetir un beneficio, ni extraer datos de forma masiva.
      </p>

      <h2>8. Cambios y contacto</h2>
      <p>
        Estos términos pueden actualizarse. La fecha aparece al inicio. Cambios, devoluciones y reembolsos
        se rigen por su <Link href="/devoluciones">política propia</Link>. Consultas:{" "}
        <a href="mailto:franciscoasurreal@gmail.com">franciscoasurreal@gmail.com</a>.
      </p>
    </LegalArticle>
  );
}
