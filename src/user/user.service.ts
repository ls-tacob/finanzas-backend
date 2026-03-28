import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm'; // Importamos DataSource
import { User } from './entities/user.entity';
import { UserInfo } from './entities/user-info.entity'; // Importación necesaria
import { CreateUserDto } from '../auth/dto/create-user.dto';
import * as bcrypt from 'bcryptjs'; // Cambiado a bcryptjs
@Injectable()
export class UserService { // Cambiado a export class (sin default)
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,

    @InjectRepository(UserInfo)
    private userInfoRepository: Repository<UserInfo>,

    private dataSource: DataSource, // Inyección correcta del DataSource
  ) {}

  async create(createUserDto: CreateUserDto, ip: string) {
    // 1. Validación robusta antes de iniciar transacción
    const existingUser = await this.userRepository.findOne({
      where: [
        { cedula: createUserDto.cedula },
        { info: { correo: createUserDto.correo } }
      ],
      relations: ['info']
    });

    if (existingUser) {
      const mensaje = existingUser.cedula === createUserDto.cedula
        ? 'La cédula ya está registrada'
        : 'El correo ya está registrado';
      throw new ConflictException(mensaje);
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {

      const user = queryRunner.manager.create(User, {
        cedula: createUserDto.cedula,
        nombres: createUserDto.nombres,
        apellidos: createUserDto.apellidos,
        idRol: createUserDto.idRol,
        password: hashedPassword,
        ip: ip,
      });
      const savedUser = await queryRunner.manager.save(user);

// 2. Guardar en tabla USUARIO_INFO
      const userInfo = queryRunner.manager.create(UserInfo, {
        idUsuario: savedUser.idUsuario,
        correo: createUserDto.correo,
        telefono: createUserDto.telefono,
        profesion: createUserDto.profesion,
        sueldoActual: createUserDto.sueldoActual || 0,
        edad: createUserDto.edad,
        direccion: createUserDto.direccion,
        ip: ip,
      });

      await queryRunner.manager.save(userInfo);

      await queryRunner.commitTransaction();

      return {
        message: 'Usuario registrado correctamente',
        cedula: savedUser.cedula
      };

    } catch (err) {
      // Si algo falla, Oracle hace rollback de ambas tablas
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      // Liberamos la conexión al pool
      await queryRunner.release();
    }
  }

  // En user.service.ts
  async findOneByEmail(correo: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: {
        info: { correo: correo } // Busca en la tabla hija
      },
      relations: ['info'] // Carga el JOIN con USUARIO_INFO
    });

    if (!user) {
      throw new NotFoundException('Las credenciales proporcionadas son incorrectas');
    }

    return user;
  }
}