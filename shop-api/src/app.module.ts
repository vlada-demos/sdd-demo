import { Module, ValidationPipe, type ValidationError as FieldError } from '@nestjs/common';
import { APP_FILTER, APP_PIPE } from '@nestjs/core';
import { MongooseModule } from '@nestjs/mongoose';
import { AppErrorFilter, ValidationError } from '@shop/errors';
import { loadConfig } from './config';
import { OrdersModule } from './orders/orders.module';
import { ProductsModule } from './products/products.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    MongooseModule.forRootAsync({ useFactory: () => ({ uri: loadConfig().mongoUri }) }),
    ProductsModule,
    OrdersModule,
    UsersModule,
  ],
  providers: [
    { provide: APP_FILTER, useClass: AppErrorFilter },
    {
      provide: APP_PIPE,
      useFactory: () =>
        new ValidationPipe({
          transform: true,
          whitelist: true,
          exceptionFactory: (errors) =>
            new ValidationError('VALIDATION_FAILED', collectMessages(errors).join('; ')),
        }),
    },
  ],
})
export class AppModule {}

function collectMessages(errors: FieldError[]): string[] {
  return errors.flatMap((error) => [
    ...Object.values(error.constraints ?? {}),
    ...collectMessages(error.children ?? []),
  ]);
}
