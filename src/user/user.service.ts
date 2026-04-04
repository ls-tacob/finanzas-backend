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
        id: savedUser.id,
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
  // LISTAR TODOS LOS USUARIOS
  async findAll() {
    return await this.userRepository.find({
      relations: ['info'],
      order: { apellidos: 'ASC' }
    });
  }
  async findByCedula(cedula: string) {
    const user = await this.userRepository.findOne({
      where: {
        cedula: cedula,
        estado: 'A' // Solo usuarios activos
      },
      relations: ['info'] // Carga los datos de USUARIO_INFO
    });

    if (!user) {
      throw new NotFoundException(`Usuario con cédula ${cedula} no encontrado`);
    }

    return user;
  }
  // user.service.ts

  async findById(id: number, showDeleted: boolean = false) {
    // Si showDeleted es true, no filtramos por dellog (admin puede ver eliminados)
    const whereCondition: any = { id: id };

    if (!showDeleted) {
      whereCondition.dellog = 'N'; // Solo usuarios NO eliminados
    }

    const user = await this.userRepository.findOne({
      where: whereCondition,
      relations: ['info']
    });

    if (!user) throw new NotFoundException(`Usuario con ID ${id} no encontrado`);

    return user;
  }

  async update(id: number, updateUserDto: any) {
    const user = await this.userRepository.findOne({
      where: { id: id },
      relations: ['info']
    });

    if (!user) throw new NotFoundException('Usuario no encontrado');

    const { info, ...userData } = updateUserDto;

    // Validación de cédula
    if (userData.cedula && userData.cedula !== user.cedula) {
      const cedulaExists = await this.userRepository.findOne({
        where: { cedula: userData.cedula }
      });
      if (cedulaExists) {
        throw new ConflictException('La cédula ya está registrada por otro usuario');
      }
    }

    // Validación de correo
    if (info?.correo && info.correo !== user.info?.correo) {
      const emailExists = await this.userInfoRepository.findOne({
        where: { correo: info.correo }
      });
      if (emailExists) throw new ConflictException('El correo ya está en uso');
    }

    // ✅ Actualizar tabla principal (incluye foto si viene)
    if (Object.keys(userData).length > 0) {
      await this.userRepository.update(id, userData);
    }

    // Actualizar tabla de detalle
    if (info && user.info) {
      await this.userInfoRepository.update(user.info.idInfo, info);
    }

    return { message: 'Usuario actualizado exitosamente' };
  }

  async remove(id: number) {
    const user = await this.userRepository.findOne({
      where: { id: id, dellog: 'N' } // Buscamos solo los NO borrados
    });

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    await this.userRepository.update(id, {
      dellog: 'S',        // Marcamos como borrado
      estado: 'I'         // 'I' de Inactivo, para que coincida con tu VARCHAR2(1)
    });

    return { message: 'Eliminación lógica exitosa' };
  }
}