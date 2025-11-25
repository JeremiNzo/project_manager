import bcrypt from 'bcryptjs';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { PaginationOptions, PaginatedResult } from '@domain/repositories/IProjectRepository';
import { User, CreateUserDTO, UpdateUserDTO } from '@domain/entities/User';

export class UserService {
  constructor(private userRepository: IUserRepository) {}

  async getProfile(userId: string): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado');
    }

    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateProfile(userId: string, data: UpdateUserDTO): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.update(userId, data);
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  // Métodos para administradores
  async createUser(data: CreateUserDTO & { role?: string }): Promise<Omit<User, 'password'>> {
    // Verificar si el email ya existe
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new Error('El email ya está registrado');
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Crear usuario
    const createData: any = {
      ...data,
      password: hashedPassword,
    };
    if (data.role) {
      createData.role = data.role as any;
    }

    const user = await this.userRepository.create(createData);
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getAllUsers(options?: PaginationOptions): Promise<PaginatedResult<Omit<User, 'password'>>> {
    const result = await this.userRepository.findAll(options);
    const usersWithoutPassword = result.data.map((user) => {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    return {
      ...result,
      data: usersWithoutPassword,
    };
  }

  async searchUsers(searchTerm: string, options?: PaginationOptions): Promise<PaginatedResult<Omit<User, 'password'>>> {
    const result = await this.userRepository.search(searchTerm, options);
    const usersWithoutPassword = result.data.map((user) => {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    });
    return {
      ...result,
      data: usersWithoutPassword,
    };
  }

  async getUserById(userId: string): Promise<Omit<User, 'password'>> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('Usuario no encontrado');
    }
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateUser(userId: string, data: UpdateUserDTO & { role?: string }): Promise<Omit<User, 'password'>> {
    const updateData: any = { ...data };
    if (data.role) {
      updateData.role = data.role as any;
    }
    const user = await this.userRepository.update(userId, updateData);
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async deleteUser(userId: string): Promise<void> {
    await this.userRepository.delete(userId);
  }
}

