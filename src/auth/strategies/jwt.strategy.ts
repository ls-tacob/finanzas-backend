import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {
    const jwtSecret = configService.get<string>('JWT_SECRET');

    if (!jwtSecret) {
      throw new Error('❌ JWT_SECRET no está definido en .env');
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtSecret,
    });
  }

// En tu backend: jwt.strategy.ts

  async validate(payload: any) {
    // 1. Buscamos al usuario (Mantenemos la relación 'info' para tener sueldo/profesión)
    const user = await this.userRepository.findOne({
      where: { cedula: payload.sub },
      relations: ['info'],
    });

    if (!user) {
      throw new UnauthorizedException('Usuario no encontrado o token inválido');
    }

    // 2. RETORNO ESTANDARIZADO:
    // Aquí eliminamos la basura. Solo propiedades claras.
    return {
      id: user.id,      // Estándar para IDs
      role: user.idRol,        // Estándar para Roles
      cedula: user.cedula,
      email: user.info?.correo || null,
      nombres: user.nombres,
      apellidos: user.apellidos,
      // Metemos el perfil completo para que tus servicios de Finanzas tengan la data
      perfil: user.info ? {
        sueldo: user.info.sueldoActual,
        profesion: user.info.profesion,
        telefono: user.info.telefono,
        edad: user.info.edad
      } : null
    };
  }
}