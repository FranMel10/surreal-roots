import { LegalArticle } from "@/components/legal/LegalArticle";

export default function CookiesPage() {
  return (
    <LegalArticle title="Política de Cookies">
      <p>
        Surreal Roots Coffee usa cookies y almacenamientos similares solo para que el sitio funcione, para
        recordar el pedido en curso y para mantener la sesión. No se usan cookies de publicidad de
        terceros ni herramientas de analítica de anuncios.
      </p>
      <h2>Necesarias</h2>
      <ul>
        <li>Sesión de la cuenta, administrada por el proveedor de inicio de sesión.</li>
        <li>Pedido en curso: si se eligió pickup, delivery o una sucursal.</li>
        <li>Código de referido de un comercio aliado, cuando se entra por su enlace.</li>
        <li>Aceptación de términos al crear la cuenta, para guardarla junto con tu perfil.</li>
      </ul>
      <h2>Preferencias</h2>
      <p>El tema claro u oscuro puede guardarse en el navegador. No identifica una compra.</p>
      <h2>El aviso al entrar</h2>
      <p>
        Al abrir el sitio aparece un aviso para aceptar o rechazar. Rechazarlo no impide seguir
        navegando ni pedir. Las cookies necesarias para el pedido y la sesión se siguen usando, porque
        sin ellas el sitio no puede completar una compra. La elección se guarda en ese navegador y el
        aviso no vuelve a mostrarse.
      </p>
      <h2>Cómo limitarlas</h2>
      <p>
        El navegador permite borrar o bloquear cookies. Si se bloquean las necesarias, el inicio de sesión
        y el checkout pueden dejar de funcionar. No se instalan cookies de publicidad.
      </p>
    </LegalArticle>
  );
}
