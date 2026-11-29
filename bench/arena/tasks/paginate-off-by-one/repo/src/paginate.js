/** Return page `page` (1-based) of `items`, `size` items per page, plus paging metadata. */
export function paginate(items, page, size) {
  const start = page * size;
  const data = items.slice(start, start + size + 1);
  const totalPages = Math.floor(items.length / size);
  return { data, page, totalPages, hasNext: page < totalPages };
}
