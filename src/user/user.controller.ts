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
  async register(@Body() createUserDto: CreateUserDto, @Ip() ip: string) {
    return await this.userService.create(createUserDto, ip);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async findAll(@Req() req) {
    // ESTÁNDAR: Usamos .role (que viene de la Strategy)
    if (Number(req.user.role) !== 1) {
      throw new ForbiddenException('No tienes autorización para ver esta lista');
    }
    return await this.userService.findAll();
  }

/*  @Get('cedula/:cedula')
  @UseGuards(JwtAuthGuard)
  async findOneCed(@Param('cedula') cedula: string, @Req() req) {
    if (Number(req.user.role) !== 1) {
      throw new ForbiddenException('No tienes autorización para ver este usuario');
    }
    return await this.userService.findByCedula(cedula);
  }*/

  // user.controller.ts

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  async findOne(@Param('id', ParseIntPipe) id: number, @Req() req) {
    const isAdmin = Number(req.user.role) === 1;
    const isOwner = Number(req.user.id) === id;

    // Si NO es admin y NO es el dueño, no puede ver
    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('No tienes autorización para ver este usuario');
    }

    // Solo admin puede ver usuarios eliminados (dellog = 'S')
    const showDeleted = isAdmin;

    return await this.userService.findById(id, showDeleted);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateUserDto: Partial<CreateUserDto>,
    @Req() req
  ) {
    const currentUser = req.user;

    // ESTÁNDAR: .role e .id
    const isAdmin = Number(currentUser.role) === 1;
    const isOwner = Number(currentUser.id) === id;

    if (!isAdmin && !isOwner) {
      throw new ForbiddenException('No tienes permiso para modificar este perfil.');
    }

    // Si no es admin, limpiamos campos sensibles que no debería poder tocar
    if (!isAdmin) {
      delete (updateUserDto as any).idRol;
      delete (updateUserDto as any).estado;
    }

    return await this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async remove(@Param('id', ParseIntPipe) id: number, @Req() req) {
    const currentUser = req.user;

    if (Number(currentUser.role) !== 1) {
      throw new ForbiddenException('Solo los administradores pueden eliminar usuarios');
    }

    if (Number(currentUser.id) === id) {
      throw new BadRequestException('No puedes eliminar tu propia cuenta de administrador');
    }

    return await this.userService.remove(id);
  }

  @Delete('me')
  @UseGuards(JwtAuthGuard)
  async deleteMyAccount(@Req() req) {
    // ESTÁNDAR: .id
    const userId = req.user.id;
    return await this.userService.remove(userId);
  }
}