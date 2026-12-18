import {
  isValidObjectId,
  type ClientSession,
  type QueryFilter,
  type Model,
  type Types,
  type UpdateQuery,
} from 'mongoose';
import { afterCursor, decodeCursor, encodeCursor, type SortDirection, type SortEntry } from './cursor';

export type Persisted<T> = T & { _id: Types.ObjectId };

export interface SessionOptions {
  session?: ClientSession;
}

export interface CursorPaginateParams<T> extends SessionOptions {
  filter?: QueryFilter<T>;
  sort?: Record<string, SortDirection>;
  cursor?: string;
  limit: number;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

export abstract class BaseRepository<T> {
  protected constructor(protected readonly model: Model<T>) {}

  async findById(id: string, options: SessionOptions = {}): Promise<Persisted<T> | null> {
    if (!isValidObjectId(id)) {
      return null;
    }
    return this.findOne({ _id: id } as QueryFilter<T>, options);
  }

  async findOne(
    filter: QueryFilter<T>,
    { session }: SessionOptions = {},
  ): Promise<Persisted<T> | null> {
    const document = await this.model
      .findOne(this.notDeleted(filter))
      .session(session ?? null)
      .lean()
      .exec();
    return document as Persisted<T> | null;
  }

  async create(data: Partial<T>, { session }: SessionOptions = {}): Promise<Persisted<T>> {
    const document = await new this.model(data).save({ session });
    return document.toObject() as Persisted<T>;
  }

  async softDelete(id: string, { session }: SessionOptions = {}): Promise<boolean> {
    if (!isValidObjectId(id)) {
      return false;
    }
    const result = await this.model
      .updateOne(
        this.notDeleted({ _id: id } as QueryFilter<T>),
        { $set: { deletedAt: new Date() } } as unknown as UpdateQuery<T>,
        { session, strict: false },
      )
      .exec();
    return result.modifiedCount === 1;
  }

  async cursorPaginate({
    filter = {},
    sort = {},
    cursor,
    limit,
    session,
  }: CursorPaginateParams<T>): Promise<CursorPage<Persisted<T>>> {
    const order = withTiebreaker(sort);
    const conditions: QueryFilter<T>[] = [this.notDeleted(filter)];
    if (cursor) {
      conditions.push(afterCursor<T>(decodeCursor(cursor, order, this.model.schema), order));
    }

    const documents = (await this.model
      .find({ $and: conditions } as QueryFilter<T>)
      .sort(Object.fromEntries(order))
      .limit(limit + 1)
      .session(session ?? null)
      .lean()
      .exec()) as Persisted<T>[];

    const items = documents.slice(0, limit);
    const last = items.at(-1);
    const hasMore = documents.length > limit;

    return { items, nextCursor: hasMore && last ? encodeCursor(last, order) : null };
  }

  private notDeleted(filter: QueryFilter<T>): QueryFilter<T> {
    return { ...filter, deletedAt: null };
  }
}

function withTiebreaker(sort: Record<string, SortDirection>): SortEntry[] {
  const entries = Object.entries(sort);
  if ('_id' in sort) {
    return entries;
  }
  return [...entries, ['_id', entries.at(-1)?.[1] ?? 1]];
}
