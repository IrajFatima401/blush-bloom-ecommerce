import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request, Response } from 'express';

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  path: string;
  timestamp: string;
  duration: string;
  data: T;
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, ApiResponse<T> | T>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T> | T> {
    const ctx = context.switchToHttp();
    const req = ctx.getRequest<Request>();
    const res = ctx.getResponse<Response>();

    return next.handle().pipe(
      map((data: T) => {
        // Prevent double wrapping if controller already formatted response
        if (data && typeof data === 'object' && 'success' in data && 'data' in data) {
          return data;
        }

        const startTime = (req as any).startTime || Date.now();
        const duration = Date.now() - startTime;
        if (!res.headersSent) {
          res.setHeader('x-response-time', `${duration}ms`);
        }

        return {
          success: true,
          statusCode: res.statusCode || 200,
          path: req.originalUrl || req.url,
          timestamp: new Date().toISOString(),
          duration: `${duration}ms`,
          data,
        };
      }),
    );
  }
}
