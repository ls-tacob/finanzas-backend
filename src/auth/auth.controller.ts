import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginDto: LoginDto) {
    // 1. Validamos credenciales contra Oracle (lo que ya tenías)
    const user = await this.authService.validateUser(
      loginDto.correo,
      loginDto.password
    );

    // 2. Si validateUser no lanzó error, generamos el JWT Stateless
    // Este método 'login' lo definimos en el AuthService en el paso anterior
    return this.authService.login(user);
  }
}