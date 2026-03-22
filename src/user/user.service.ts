import { Injectable, NotFoundException } from '@nestjs/common';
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
    console.log('DATOS RECIBIDOS:', JSON.stringify(createUserDto, null, 2));
    console.log('IP DETECTADA:', ip);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(createUserDto.password, salt);
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Guardar en tabla USUARIO
      const user = new User();
      user.cedula = createUserDto.cedula;
      user.nombres = createUserDto.nombres;
      user.apellidos = createUserDto.apellidos;
      user.idRol = createUserDto.idRol;
      user.password = hashedPassword; // Asegúrate de que esta variable tenga el hash
      user.ip = ip;
      user.estado = 'A';

// En lugar de queryRunner.manager.create, usa el objeto que acabamos de instanciar
      const savedUser = await queryRunner.manager.save(user);

      // 2. Guardar en tabla USUARIO_INFO
      const userInfo = queryRunner.manager.create(UserInfo, {
        cedula: savedUser.cedula,
        correo: createUserDto.correo,
        sueldoActual: createUserDto.sueldoActual || 0,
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

// En tu UserService
  async findOneByEmail(correo: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: {
        info: { correo: correo } // Buscamos DENTRO de la relación 'info'
      },
      relations: ['info'] // Cargamos la tabla hija para tener los datos
    });

    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }
}