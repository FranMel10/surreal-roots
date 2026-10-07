import Link from "next/link";
import { LegalArticle } from "@/components/legal/LegalArticle";

export default function PrivacidadPage() {
  return (
    <LegalArticle title="Política de Privacidad">
      <p>
        Surreal Roots Coffee, en adelante “Surreal Roots”, reconoce la importancia de proteger la privacidad
        y los datos personales de las personas que utilizan la plataforma, el sitio web, realizan pedidos,
        participan en programas de fidelización o se comunican con la marca.
      </p>
      <p>
        Esta política explica qué información puede recopilarse, para qué se utiliza, cómo se protege y
        cuáles son los derechos de sus titulares.
      </p>

      <h2>1. Responsable del tratamiento</h2>
      <p>
        El responsable es quien opera y administra Surreal Roots Coffee y sus plataformas digitales, desde
        El Salvador. Consultas de privacidad:{" "}
        <a href="mailto:franciscoasurreal@gmail.com">franciscoasurreal@gmail.com</a> y los canales de{" "}
        <Link href="/contacto">Contacto</Link>. Los datos de identificación fiscal se publican en esa página
        cuando correspondan.
      </p>

      <h2>2. Datos que podemos recopilar</h2>
      <p>Según la interacción, Surreal Roots puede recopilar:</p>
      <ul>
        <li>Nombre y apellido.</li>
        <li>Número de teléfono.</li>
        <li>Dirección de entrega, cuando haga falta para un pedido.</li>
        <li>Correo electrónico.</li>
        <li>Información de pedidos y compras.</li>
        <li>Información para administrar beneficios, puntos, cashback o recompensas.</li>
        <li>Datos enviados en formularios, por ejemplo una solicitud de afiliación.</li>
        <li>Nombre o datos de redes sociales, solo si la persona decide darlos.</li>
        <li>Información técnica necesaria para el funcionamiento y la seguridad de la plataforma.</li>
      </ul>
      <p>Se procura recopilar solo lo necesario para cada finalidad.</p>

      <h2>3. Finalidades del tratamiento</h2>
      <h3>A. Procesar pedidos</h3>
      <p>Recibir, preparar, cobrar y entregar o dejar listo un pedido.</p>
      <h3>B. Comunicación con el cliente</h3>
      <p>Avisar sobre el pedido, la entrega, el retiro, un cambio o una incidencia.</p>
      <h3>C. Programas de fidelización</h3>
      <p>Administrar puntos, cashback, promociones, la ruleta y otros beneficios de la casa.</p>
      <h3>D. Atención al cliente</h3>
      <p>Responder consultas, reclamaciones y mensajes.</p>
      <h3>E. Programa de afiliados</h3>
      <p>
        Si alguien pide información para ser afiliado o negocio asociado, esos datos se usan para responder
        y evaluar la solicitud.
      </p>
      <h3>F. Seguridad</h3>
      <p>
        Prevenir fraude, abuso y accesos no autorizados. El precio de un pedido, el resultado de la ruleta
        y el estado de un pago los calcula o confirma el servidor, no el navegador.
      </p>
      <h3>G. Comunicaciones comerciales</h3>
      <p>
        Promociones, novedades y beneficios solo se envían si la persona marcó que desea recibirlos. Ese
        aviso es independiente de la aceptación de los términos, que sí es necesaria para crear cuenta o
        pedir. Se puede pedir dejar de recibirlos por los canales de contacto.
      </p>

      <h2>4. Pagos</h2>
      <p>
        El pago lo procesa Wompi. Surreal Roots no almacena el número completo de la tarjeta. El tratamiento
        que haga el proveedor de pagos sigue también sus propias reglas.
      </p>

      <h2>5. Proveedores tecnológicos</h2>
      <p>Para operar la plataforma se usan servicios de:</p>
      <ul>
        <li>inicio de sesión (Clerk, y Google si la persona elige Continuar con Google);</li>
        <li>alojamiento y base de datos;</li>
        <li>procesamiento de pagos;</li>
        <li>envío del formulario de afiliados al correo de la marca;</li>
        <li>seguridad e infraestructura.</li>
      </ul>
      <p>
        Esos proveedores acceden solo a lo necesario para el servicio contratado. La clave de administración
        de la base de datos no se publica en el sitio: vive en el servidor.
      </p>

      <h2>6. Compartición de información</h2>
      <p>Surreal Roots no vende los datos personales de sus clientes. Puede comunicarlos cuando haga falta para:</p>
      <ul>
        <li>preparar o entregar un pedido, incluso a una tienda aliada de retiro;</li>
        <li>procesar un pago;</li>
        <li>prestar un servicio tecnológico;</li>
        <li>cumplir una obligación legal o un requerimiento de autoridad competente;</li>
        <li>proteger derechos o seguridad de Surreal Roots, de sus usuarios o de terceros;</li>
        <li>o cuando el titular lo haya autorizado.</li>
      </ul>

      <h2>7. Conservación</h2>
      <p>
        Los datos se conservan el tiempo necesario para la finalidad, las obligaciones legales, las
        controversias y el registro de las operaciones. Después se eliminan, se anonimizan o se conservan
        solo si hay una razón legal.
      </p>

      <h2>8. Seguridad</h2>
      <p>
        Se aplican medidas técnicas y organizativas razonables contra acceso no autorizado, pérdida,
        alteración, divulgación, destrucción y fraude. Pueden incluir control de acceso, autenticación,
        protección de credenciales, copias de seguridad del proveedor de base de datos y restricciones de
        acceso interno. Ningún sistema en internet garantiza seguridad absoluta.
      </p>

      <h2>9. Derechos del titular</h2>
      <p>
        Quien sea titular puede ejercer los derechos que reconozca la legislación salvadoreña aplicable,
        entre ellos acceso, rectificación, cancelación o eliminación cuando corresponda, oposición y
        limitación del tratamiento. Las solicitudes se hacen por los canales de <Link href="/contacto">Contacto</Link>.
        Surreal Roots puede pedir datos razonables para verificar la identidad antes de ejecutarlas.
      </p>

      <h2>10. Menores de edad</h2>
      <p>
        La plataforma no está destinada a recopilar a propósito datos de menores sin la autorización que
        la ley exija de sus representantes. Si se recibe información de un menor de forma indebida, se
        puede eliminar o restringir.
      </p>

      <h2>11. Cookies</h2>
      <p>
        El detalle está en la <Link href="/cookies">Política de Cookies</Link>. Se usan cookies necesarias
        para la sesión, el pedido en curso y la seguridad. No se usan cookies de publicidad de terceros.
      </p>

      <h2>12. Actualizaciones</h2>
      <p>
        Esta política puede cambiar por razones legales, técnicas u operativas. La fecha de actualización
        aparece al inicio. Si el cambio es relevante, se procura avisarlo en la plataforma.
      </p>

      <h2>13. Contacto</h2>
      <p>
        Privacidad: <a href="mailto:franciscoasurreal@gmail.com">franciscoasurreal@gmail.com</a>. Surreal
        Roots Coffee, El Salvador.
      </p>
    </LegalArticle>
  );
}
