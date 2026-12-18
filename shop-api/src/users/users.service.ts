import { Injectable } from '@nestjs/common';
import { NotFoundError } from '@shop/errors';
import { toUserDto, type UserDto } from './dto/user.dto';
import { UsersRepository } from './users.repository';

@Injectable()
export class UsersService {
  constructor(private readonly users: UsersRepository) {}

  async getById(id: string): Promise<UserDto> {
    const user = await this.users.findById(id);
    if (!user) {
      throw new NotFoundError('USER_NOT_FOUND', `User ${id} not found`);
    }
    return toUserDto(user);
  }
}
