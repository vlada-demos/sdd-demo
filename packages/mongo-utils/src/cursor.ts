import { ValidationError } from '@shop/errors';
import type { QueryFilter, Schema } from 'mongoose';

export type SortDirection = 1 | -1;
export type SortEntry = [field: string, direction: SortDirection];

export function encodeCursor(document: object, sort: SortEntry[]): string {
  const values = sort.map(([field]) => (document as Record<string, unknown>)[field]);
  return Buffer.from(JSON.stringify(values)).toString('base64url');
}

export function decodeCursor(cursor: string, sort: SortEntry[], schema: Schema): unknown[] {
  try {
    const values: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    if (!Array.isArray(values) || values.length !== sort.length) {
      throw new TypeError('Unexpected cursor shape');
    }

    return sort.map(([field], index) => {
      const value: unknown = schema.path(field).cast(values[index]);
      if (value === null || value === undefined) {
        throw new TypeError('Unexpected cursor value');
      }
      return value;
    });
  } catch {
    throw new ValidationError('INVALID_CURSOR', 'Cursor is invalid');
  }
}

export function afterCursor<T>(values: unknown[], sort: SortEntry[]): QueryFilter<T> {
  const branches = sort.map(([field, direction], index) => {
    const equalPrefix = sort.slice(0, index).map(([name], position) => [name, values[position]]);
    return {
      ...Object.fromEntries(equalPrefix),
      [field]: { [direction === 1 ? '$gt' : '$lt']: values[index] },
    };
  });

  return { $or: branches } as QueryFilter<T>;
}
