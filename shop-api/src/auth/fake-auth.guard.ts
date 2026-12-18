import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ForbiddenError } from '@shop/errors';
import { isObjectIdOrHexString } from 'mongoose';
import type { AuthenticatedRequest } from './authenticated-request';

@Injectable()
export class FakeAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = request.header('x-user-id');

    if (!userId || !isObjectIdOrHexString(userId)) {
      throw new ForbiddenError('USER_REQUIRED', 'A valid x-user-id header is required');
    }

    request.userId = userId;
    return true;
  }
}
