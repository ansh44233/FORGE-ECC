/** Format a Date as YYYY-MM-DD (UTC). */
export function formatDay(date) {
  return date.toISOString().slice(0, 10);
}

/** Add n whole days (UTC). */
export function addDays(date, n) {
  const copy = new Date(date.getTime());
  copy.setUTCDate(copy.getUTCDate() + n);
  return copy;
}
