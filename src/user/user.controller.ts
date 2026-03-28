import {
  Controller,
  Post,
  Body,
  Ip,
  Get,
  Param,
  Patch,
  ParseIntPipe,
  UseGuards,
  Req,
  ForbiddenException,
  Delete,
  BadRequestException,
} from '@nestjs/common'; // Agrega Ip aquí
import { UserService } from './user.service';
import { CreateUserDto } from '../auth/dto/create-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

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

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(@Req() req) {
    console.log(req.user);
    // Asumiendo que 1 es el ID para el rol de ADMINISTRADOR en tu tabla de roles
    if (req.user.role != 1) {
      throw new ForbiddenException('No tienes autorización para ver esta lista');
    }
    return await this.userService.findAll();
  }


  @Get('cedula/:cedula')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('cedula') cedula: string, @Req() req) {
    if (req.user.role != 1) {
      throw new ForbiddenException('No tienes autorización para ver este usuario');
    }
    return await this.userService.findByCedula(cedula);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard) // Asumo que usas JWT
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: Partial<CreateUserDto>,
    @Req() req // Accedemos al usuario que hace la petición
  ) {
    const currentUser = req.user; // El usuario logueado

    // VALIDACIÓN DE AUTORIZACIÓN
    const isAdmin = currentUser.idRol === 1; // Ajusta según tu ID de admin
    const isOwner = currentUser.idUsuario === id;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('No tienes permiso para modificar este perfil.');
    }

    // PROTECCIÓN DE CAMPOS SENSIBLES
    // Si NO es admin, eliminamos campos que solo un admin debería tocar
    if (!isAdmin) {
      delete updateUserDto.idRol;
      delete updateUserDto.estado;
      delete updateUserDto.estado;
    }

    return await this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Req() req
  ) {
    const currentUser = req.user;

    // REGLA CRÍTICA: Solo el Admin (idRol === 1) puede borrar
    if (currentUser.idRol !== 1) {
      throw new ForbiddenException('Solo los administradores pueden eliminar usuarios');
    }

    // CASO LÍMITE: ¿Puede un admin borrarse a sí mismo?
    // Mejor evitarlo para no quedar con 0 admins.
    if (currentUser.idUsuario === id) {
      throw new BadRequestException('No puedes eliminar tu propia cuenta de administrador');
    }

    return await this.userService.remove(id);
  }

  // En el Controlador
  @Delete('me') // Una ruta especial para el usuario mismo
  @UseGuards(JwtAuthGuard)
  async deleteMyAccount(@Req() req) {
    const userId = req.user.idUsuario;

    // No necesitas ser Admin, solo ser tú mismo
    return await this.userService.remove(userId);
  }
}
