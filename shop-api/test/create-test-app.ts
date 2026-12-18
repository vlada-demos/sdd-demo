import { randomUUID } from 'node:crypto';
import os from 'node:os';
import type { INestApplication } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import { createConnection, type Connection } from 'mongoose';
import type { App } from 'supertest/types';

export interface TestApp {
  app: INestApplication<App>;
  connection: Connection;
  close: () => Promise<void>;
}

export async function createTestApp(): Promise<TestApp> {
  const uri = new URL(process.env.TEST_MONGO_URI ?? '');
  uri.pathname = `/test-${randomUUID()}`;
  process.env.MONGO_URI = uri.toString();
  process.env.API_URL = 'http://localhost:3001';

  const { AppModule } = await import('../src/app.module');
  const connection = await createConnection(uri.toString(), { runtimeAdapters: { os } }).asPromise();
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(getConnectionToken())
    .useValue(connection)
    .compile();
  const app = moduleRef.createNestApplication<INestApplication<App>>();
  await app.init();

  return {
    app,
    connection,
    close: async () => {
      await connection.dropDatabase();
      await app.close();
    },
  };
}
