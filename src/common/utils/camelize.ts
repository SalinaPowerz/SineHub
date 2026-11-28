/** UserID -> userId, FirstName -> firstName, MovieID -> movieId */
function camelKey(key: string): string {
  const s = key.replace(/ID$/, 'Id');
  return s.charAt(0).toLowerCase() + s.slice(1);
}

export function camelize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(camelize);
  if (value instanceof Date) return value;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        camelKey(k),
        camelize(v),
      ]),
    );
  }
  return value;
}
