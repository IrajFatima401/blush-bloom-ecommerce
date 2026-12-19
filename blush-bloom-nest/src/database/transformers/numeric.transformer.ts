import { ValueTransformer } from 'typeorm';

/**
 * Converts PostgreSQL numeric/decimal strings to JavaScript numbers on read.
 */
export const numericTransformer: ValueTransformer = {
  to: (value?: number | null): number | null | undefined => value,
  from: (value?: string | number | null): number | null | undefined => {
    if (value === null || value === undefined) {
      return value;
    }
    return Number(value);
  },
};
