import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { Role } from '../enums/role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger('RequestFlow:Guard');

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const req = context.switchToHttp().getRequest<Request>();
    const routeName = `${context.getClass().name}.${context.getHandler().name}()`;

    if (isPublic) {
      this.logger.log(`[Stage 2: Guard] ${routeName} is marked @Public() -> Access Granted`);
      return true;
    }

    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      this.logger.log(`[Stage 2: Guard] ${routeName} has no specific role restriction -> Access Granted`);
      return true;
    }

    // Extract role from x-role header or Bearer admin-token
    const rawRole = req.headers['x-role'] as string;
    const authHeader = req.headers['authorization'];
    let userRole: string | undefined = rawRole?.toLowerCase();

    if (!userRole && authHeader === 'Bearer admin-token') {
      userRole = Role.ADMIN;
    }

    if (!userRole) {
      this.logger.warn(`[Stage 2: Guard] ${routeName} rejected: Missing required role header (x-role)`);
      throw new UnauthorizedException('Authentication required. Please provide a valid role via x-role header (e.g. x-role: admin) or Bearer token');
    }

    const hasRole = requiredRoles.includes(userRole as Role);
    if (!hasRole) {
      this.logger.warn(`[Stage 2: Guard] ${routeName} rejected: User role '${userRole}' does not match required roles [${requiredRoles.join(', ')}]`);
      throw new ForbiddenException(`Access denied. Requires one of roles: [${requiredRoles.join(', ')}]`);
    }

    this.logger.log(`[Stage 2: Guard] ${routeName} approved for role '${userRole}' -> Access Granted`);
    return true;
  }
}
