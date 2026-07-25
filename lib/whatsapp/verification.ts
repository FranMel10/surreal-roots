/**
 * Verificación por WhatsApp de costo cero.
 *
 * En vez de enviar un mensaje (que Meta cobra desde jul-2025 para
 * templates de autenticación), hacemos que el cliente nos escriba
 * a nosotros. Recibir mensajes por el webhook de Meta es gratis
 * siempre, sin importar el volumen.
 */

// Sin 0/O/1/I/L — evita ambigüedad si el cliente lo retipea a mano.
const CODE_CHARSET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function generateVerificationCode(): string {
  let code = "";
  for (let i = 0; i < 5; i++) {
    code += CODE_CHARSET[Math.floor(Math.random() * CODE_CHARSET.length)];
  }
  return code;
}

/**
 * Arma el link wa.me que abre WhatsApp con el mensaje pre-escrito.
 * El cliente solo tiene que tocar "Enviar".
 */
export function buildWhatsAppVerifyLink(code: string): string {
  const businessNumber = process.env.WHATSAPP_BUSINESS_NUMBER; // ej: 50370000000 (sin +, sin espacios)
  const text = encodeURIComponent(code);
  return `https://wa.me/${businessNumber}?text=${text}`;
}

/**
 * Normaliza números que llegan del webhook de Meta (vienen sin '+')
 * al mismo formato E.164 que usamos en el resto de la app.
 */
export function normalizePhoneNumber(rawNumber: string): string {
  const digits = rawNumber.replace(/\D/g, "");
  return digits.startsWith("+") ? digits : `+${digits}`;
}
