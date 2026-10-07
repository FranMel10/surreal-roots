const LOCAL_PHONE = /^[267]\d{7}$/;

export function normalizeContactPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const local = digits.startsWith("503") && digits.length === 11 ? digits.slice(3) : digits;
  if (!LOCAL_PHONE.test(local)) return null;
  return local;
}

export function formatContactPhone(local: string): string {
  if (local.length !== 8) return local;
  return `${local.slice(0, 4)}-${local.slice(4)}`;
}

export function contactPhoneHref(local: string): string {
  return `tel:+503${local.replace(/\D/g, "")}`;
}
