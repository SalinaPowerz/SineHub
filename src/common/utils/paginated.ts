export class Paginated<T> {
  constructor(
    public readonly items: T[],
    public readonly meta: Record<string, unknown>,
  ) {}
}

export function pageMeta(page: number, limit: number, total: number) {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}
