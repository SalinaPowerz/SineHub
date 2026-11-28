import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, map } from 'rxjs';
import { RESPONSE_MESSAGE } from '../decorators/response-message.decorator';
import { camelize } from '../utils/camelize';
import { Paginated } from '../utils/paginated';

/** Wraps every success response as {success, statusCode, message, data}. */
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  constructor(private readonly reflector: Reflector) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const method = context
      .switchToHttp()
      .getRequest<{ method: string }>().method;
    const handler = context.getHandler();
    // Nest applies @HttpCode() after interceptors run, so read it ourselves.
    const statusCode =
      this.reflector.get<number | undefined>('__httpCode__', handler) ??
      (method === 'POST' ? 201 : 200);
    const message =
      this.reflector.get<string | undefined>(RESPONSE_MESSAGE, handler) ??
      (method === 'POST' ? 'Created' : method === 'GET' ? 'OK' : 'Updated');

    return next.handle().pipe(
      map((payload: unknown) => {
        if (payload instanceof Paginated) {
          return {
            success: true,
            statusCode,
            message,
            data: camelize(payload.items),
            meta: payload.meta,
          };
        }
        return {
          success: true,
          statusCode,
          message,
          data: camelize(payload ?? null),
        };
      }),
    );
  }
}
