import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UserService, // <--- Inyectado correctamente
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(correo: string, pass: string): Promise<any> {
    const user = await this.usersService.findOneByEmail(correo);

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    const isMatch = await bcrypt.compare(pass, user.password);

    if (!isMatch) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    return user;
  }

  async login(user: any) {
    console.log('Datos del usuario en login:', user); // Revisa la terminal del Back
    const payload = {
      sub: user.cedula,
      email: user.info?.correo,
      role: user.idRol // El token ya lo tiene, esto está bien
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,             // <--- NUEVO: Agregamos el ID para el PATCH
        idRol: user.idRol,       // <--- NUEVO: Agregamos el Rol para la lógica de la UI
        cedula: user.cedula,
        nombres: user.nombres,
        apellidos: user.apellidos,
        correo: user.info?.correo
      }
    };
  }
}