// How dog details and dates are worded on screen.

/** S2-AC2: an Unknown detail is never blank. It tells the foster what to do. */
export function describeDetail(value: string): string {
  return value === "Unknown" ? "Unknown, ask the shelter" : value;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-11-17" -> "Nov 17, 2026". Read as a calendar day, so time zones can't shift it. */
export function formatDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}

/** "2026-11-17" -> "Nov 17", for the dog list rows. */
export function formatShortDate(isoDate: string): string {
  const [, m, d] = isoDate.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}

/** 9 -> "9 yrs", 1 -> "1 yr", 0 -> "Under 1 yr" (list rows). */
export function formatAgeShort(years: number): string {
  if (years < 1) return "Under 1 yr";
  return years === 1 ? "1 yr" : `${years} yrs`;
}

/** 9 -> "9 years", 1 -> "1 year", 0 -> "Under 1 year" (profile). */
export function formatAgeLong(years: number): string {
  if (years < 1) return "Under 1 year";
  return years === 1 ? "1 year" : `${years} years`;
}
