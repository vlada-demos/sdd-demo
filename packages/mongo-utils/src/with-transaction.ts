import type { ClientSession, Connection } from 'mongoose';

export async function withTransaction<TResult>(
  connection: Connection,
  fn: (session: ClientSession) => Promise<TResult>,
): Promise<TResult> {
  const session = await connection.startSession();
  try {
    return await session.withTransaction(() => fn(session));
  } finally {
    await session.endSession();
  }
}
