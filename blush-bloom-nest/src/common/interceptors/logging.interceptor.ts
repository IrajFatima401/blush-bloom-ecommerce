import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('RequestFlow:Interceptor');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const handlerName = `${context.getClass().name}.${context.getHandler().name}()`;
    const start = Date.now();

    this.logger.log(`[Stage 3: Interceptor (Pre-Controller)] Calling -> ${handlerName}`);

    return next.handle().pipe(
      tap(() => {
        const elapsed = Date.now() - start;
        this.logger.log(
          `[Stage 6: Interceptor (Post-Controller)] Returning from -> ${handlerName} (Handler took ${elapsed}ms)`,
        );
      }),
    );
  }
}
