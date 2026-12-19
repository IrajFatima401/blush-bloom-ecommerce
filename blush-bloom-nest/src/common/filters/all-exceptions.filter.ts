import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { QueryFailedError } from 'typeorm';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('RequestFlow:ExceptionFilter');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    let errorName = 'Internal Server Error';
    let message: string | string[] = 'Internal server error occurred';

    if (exception instanceof QueryFailedError) {
      const driverError = (exception as any).driverError as
        | { code?: string; detail?: string }
        | undefined;
      const pgCode = driverError?.code;

      if (pgCode === '23505') {
        status = HttpStatus.CONFLICT;
        errorName = 'Conflict';
        message =
          driverError?.detail || 'A record with this unique value already exists';
      } else if (pgCode === '23503') {
        status = HttpStatus.BAD_REQUEST;
        errorName = 'Bad Request';
        message =
          driverError?.detail ||
          'Referenced record does not exist or cannot be removed while in use';
      } else if (pgCode === '22P02') {
        status = HttpStatus.BAD_REQUEST;
        errorName = 'Bad Request';
        message = 'Invalid input syntax for database query';
      } else {
        errorName = 'Database Error';
        message = exception.message;
      }
    } else if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
      errorName = exception instanceof HttpException ? exception.name : 'Error';
    } else if (
      exceptionResponse &&
      typeof exceptionResponse === 'object' &&
      'message' in exceptionResponse
    ) {
      const respObj = exceptionResponse as Record<string, any>;
      message = respObj.message;
      errorName =
        respObj.error ||
        (exception instanceof HttpException
          ? exception.name
          : (exception as any)?.constructor?.name || 'Error');
    } else if (exception instanceof Error) {
      message = exception.message;
      errorName = exception.name;
    }

    this.logger.error(
      `[Stage 7: Exception Filter] Caught -> ${request.method} ${request.url} | Status: ${status} | Error: ${errorName} | Message: ${JSON.stringify(message)}`,
    );

    const errorPayload = {
      success: false,
      statusCode: status,
      error: errorName,
      message,
      timestamp: new Date().toISOString(),
      path: request.originalUrl || request.url,
      requestId: (request as any).requestId,
    };

    response.status(status).json(errorPayload);
  }
}
