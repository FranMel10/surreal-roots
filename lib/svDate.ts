export const SV_TZ = "America/El_Salvador";

export function svDateParts(now = new Date()): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: SV_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const year = Number(parts.find((p) => p.type === "year")?.value);
  const month = Number(parts.find((p) => p.type === "month")?.value);
  const day = Number(parts.find((p) => p.type === "day")?.value);
  return { year, month, day };
}

function isLeap(year: number) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** birthday is YYYY-MM-DD. Feb 29 en año no bisiesto se celebra el 28. */
export function isBirthdayToday(birthday: string, now = new Date()): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthday);
  if (!match) return false;
  const month = Number(match[2]);
  const day = Number(match[3]);
  const today = svDateParts(now);

  if (month === 2 && day === 29 && !isLeap(today.year)) {
    return today.month === 2 && today.day === 28;
  }

  return today.month === month && today.day === day;
}
