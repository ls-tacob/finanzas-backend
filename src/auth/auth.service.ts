import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt'; // <--- NUEVA HERRAMIENTA
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UserService,
    private readonly jwtService: JwtService, // <--- 1. Inyectamos el servicio de JWT
  ) {}

  // Este es tu método que ya funcionaba (Validación)
  async validateUser(correo: string, pass: string): Promise<any> {
    const user = await this.usersService.findOneByEmail(correo);

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const isMatch = await bcrypt.compare(pass, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const { password, ...result } = user;
    return result;
  }

  // 2. NUEVO MÉTODO: Generación del Token (Sesión)
  async login(user: any) {
    // El 'payload' es la info que viajará dentro del token.
    // Mantenlo ligero: solo lo necesario para identificar al usuario.
    const payload = {
      sub: user.cedula,
      email: user.info?.correo, // Usamos la relación que arreglamos antes
      role: user.idRol
    };

    return {
      // Firmamos el payload para crear el token stateless
      access_token: this.jwtService.sign(payload),
      // Enviamos datos básicos para que Flutter los muestre en el perfil
      user: {
        cedula: user.cedula,
        nombres: user.nombres,
        apellidos: user.apellidos
      }
    };
  }
}