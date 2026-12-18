import type { Persisted } from '@shop/mongo-utils';
import type { User } from '../schemas/user.schema';

export interface UserDto {
  id: string;
  email: string;
  displayName: string;
}

export function toUserDto(user: Persisted<User>): UserDto {
  return {
    id: user._id.toString(),
    email: user.email,
    displayName: user.displayName,
  };
}
