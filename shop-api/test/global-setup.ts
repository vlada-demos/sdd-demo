import { MongoMemoryReplSet } from 'mongodb-memory-server-core';

export default async function globalSetup(): Promise<void> {
  const mongo = await MongoMemoryReplSet.create({ binary: { version: '7.0.24' } });
  process.env.TEST_MONGO_URI = mongo.getUri();
  (globalThis as { mongo?: MongoMemoryReplSet }).mongo = mongo;
}
