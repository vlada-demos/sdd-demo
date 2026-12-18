import { NotFoundError } from '@shop/errors';
import { Types } from 'mongoose';
import type { UsersRepository } from '../users.repository';
import { UsersService } from '../users.service';

describe('UsersService', () => {
  const repository = { findById: jest.fn() };
  const service = new UsersService(repository as unknown as UsersRepository);

  it('maps a user to its dto', async () => {
    const _id = new Types.ObjectId();
    repository.findById.mockResolvedValue({ _id, email: 'ada@example.com', displayName: 'Ada' });

    await expect(service.getById(_id.toString())).resolves.toEqual({
      id: _id.toString(),
      email: 'ada@example.com',
      displayName: 'Ada',
    });
  });

  it('throws NotFoundError when the user is missing', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.getById('missing')).rejects.toBeInstanceOf(NotFoundError);
  });
});
