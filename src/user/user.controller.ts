import { Controller, Post, Body, Ip } from '@nestjs/common'; // Agrega Ip aquí
import { UserService } from './user.service';
import { CreateUserDto } from '../auth/dto/create-user.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('register')
  async register(
    @Body() createUserDto: CreateUserDto,
    @Ip() ip: string, // NestJS extrae la IP automáticamente
  ) {
    // Adiós a request.socket, request.connection y al error de ESLint
    return await this.userService.create(createUserDto, ip);
  }
}
