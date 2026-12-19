import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('RequestFlow:Middleware');

  use(req: Request, res: Response, next: NextFunction): void {
    const startTime = Date.now();
    const requestId = (req.headers['x-request-id'] as string) || randomUUID();

    // Attach tracking properties to request object
    (req as any).requestId = requestId;
    (req as any).startTime = startTime;

    // Set x-request-id header on the outgoing response
    res.setHeader('x-request-id', requestId);

    this.logger.log(
      `[Stage 1: Middleware] Incoming -> ${req.method} ${req.originalUrl || req.url} (ReqID: ${requestId})`,
    );

    res.on('finish', () => {
      const duration = Date.now() - startTime;
      const statusCode = res.statusCode;
      const statusIcon = statusCode < 400 ? 'SUCCESS' : 'ERROR';

      this.logger.log(
        `[Stage 1: Middleware] Completed -> ${req.method} ${req.originalUrl || req.url} [${statusCode} ${statusIcon}] in ${duration}ms`,
      );
    });

    next();
  }
}
