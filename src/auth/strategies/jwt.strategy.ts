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

  async validate(payload: any) {
    console.log('🔐 Validando token para usuario:', payload.sub);

    // Buscar usuario por cédula incluyendo la relación 'info' para obtener el correo
    const user = await this.userRepository.findOne({
      where: { cedula: payload.sub },
      relations: ['info'], // <--- IMPORTANTE: traer la relación UserInfo
    });

    if (!user) {
      console.log('❌ Usuario no encontrado:', payload.sub);
      throw new UnauthorizedException('Usuario no encontrado');
    }

    console.log('✅ Usuario autenticado:', user.cedula);

    // Retornar datos que estarán en req.user
    return {
      id: user.idUsuario,      // ID numérico
      cedula: user.cedula,
      sub: payload.sub,
      email: user.info?.correo || null, // <--- Correo desde la relación UserInfo
      role: user.idRol,
      nombres: user.nombres,
      apellidos: user.apellidos,
      idUsuario: user.idUsuario,
    };
  }
}