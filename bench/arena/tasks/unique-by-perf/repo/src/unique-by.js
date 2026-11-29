/** Keep the first item for each key, in input order. */
export function uniqueBy(items, keyFn) {
  const out = [];
  for (const item of items) {
    if (!out.some(existing => keyFn(existing) === keyFn(item))) out.push(item);
  }
  return out;
}
