import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    console.log('🔐 JwtAuthGuard - Header:', authHeader);

    if (!authHeader) {
      console.log('❌ No hay header Authorization');
      throw new UnauthorizedException('No se proporcionó token');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      console.log('❌ El token está vacío');
      throw new UnauthorizedException('Token no válido');
    }

    return super.canActivate(context);
  }

  handleRequest(err: any, user: any, info: any) {
    console.log('🔐 JwtAuthGuard - User:', user);
    console.log('🔐 JwtAuthGuard - Info:', info);
    console.log('🔐 JwtAuthGuard - Error:', err);

    if (err || !user) {
      throw err || new UnauthorizedException('No autorizado. Token inválido o expirado.');
    }
    return user;
  }
}