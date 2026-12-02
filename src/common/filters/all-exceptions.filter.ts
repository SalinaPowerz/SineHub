import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import { STATUS_CODES } from 'node:http';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<{
      status: (c: number) => { json: (b: unknown) => void };
    }>();

    let status = 500;
    let errors: string[] = ['Internal server error'];

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      const raw =
        typeof body === 'string'
          ? body
          : (body as { message?: string | string[] }).message;
      errors = Array.isArray(raw) ? raw : [raw ?? exception.message];

      // Rate limit hit: replace the default "ThrottlerException: ..." text
      if (status === 429) {
        errors = ['Too many requests, please try again later'];
      }
    } else {
      const e = exception as {
        code?: string;
        driverError?: { code?: string };
      };
      const code = e?.code ?? e?.driverError?.code;
      if (code === 'ER_DUP_ENTRY') {
        status = 409;
        errors = ['Duplicate entry'];
      } else if (code === 'ER_NO_REFERENCED_ROW_2') {
        status = 400;
        errors = ['Referenced record does not exist'];
      } else {
        this.logger.error(exception);
      }
    }

    res.status(status).json({
      success: false,
      statusCode: status,
      message: (STATUS_CODES[status] ?? 'error').toLowerCase(),
      errors,
    });
  }
}