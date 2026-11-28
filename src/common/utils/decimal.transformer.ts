import { ValueTransformer } from 'typeorm';

/** MySQL returns DECIMAL as string; expose it as a JS number. */
export const decimalTransformer: ValueTransformer = {
  to: (value?: number | null) => value,
  from: (value?: string | number | null) =>
    value === null || value === undefined ? value : Number(value),
};

export const round2 = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;
