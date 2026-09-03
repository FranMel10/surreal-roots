/** Teléfono de perfil (El Salvador). No es OTP; solo contacto para el local. */
export function normalizeCustomerPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return null;

  if (digits.length === 8) return `+503${digits}`;
  if (digits.startsWith("503") && digits.length === 11) return `+${digits}`;
  if (digits.length >= 8 && digits.length <= 15) return `+${digits}`;

  return null;
}
