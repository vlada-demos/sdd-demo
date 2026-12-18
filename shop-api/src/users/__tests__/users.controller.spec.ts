import { Types } from 'mongoose';
import request from 'supertest';
import { createTestApp, type TestApp } from '../../../test/create-test-app';
import { UsersRepository } from '../users.repository';

describe('UsersController', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await createTestApp();
  });

  afterAll(() => testApp.close());

  const me = (userId: string) =>
    request(testApp.app.getHttpServer()).get('/users/me').set('x-user-id', userId);

  it('returns the current user', async () => {
    const user = await testApp.app
      .get(UsersRepository)
      .create({ email: 'ada@example.com', displayName: 'Ada' });

    const response = await me(user._id.toString()).expect(200);

    expect(response.body).toEqual({
      id: user._id.toString(),
      email: 'ada@example.com',
      displayName: 'Ada',
    });
  });

  it('returns 404 for an unknown user', async () => {
    const response = await me(new Types.ObjectId().toString()).expect(404);

    expect(response.body).toMatchObject({ error: { code: 'USER_NOT_FOUND' } });
  });
});
