import { Repository, Like } from 'typeorm';
import { AppDataSource } from '../database/data-source';
import { IUserRepository } from '@domain/repositories/IUserRepository';
import { PaginationOptions, PaginatedResult } from '@domain/repositories/IProjectRepository';
import { User, CreateUserDTO, UpdateUserDTO, UserRole } from '@domain/entities/User';
import { UserEntity } from '../database/entities/UserEntity';

export class UserRepository implements IUserRepository {
  private repository: Repository<UserEntity>;

  constructor() {
    this.repository = AppDataSource.getRepository(UserEntity);
  }

  async create(data: CreateUserDTO): Promise<User> {
    const user = this.repository.create({
      ...data,
      role: UserRole.USER,
    });
    return await this.repository.save(user);
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.repository.findOne({ where: { id } });
    return user || null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.repository.findOne({ where: { email } });
    return user || null;
  }

  async update(id: string, data: UpdateUserDTO & { role?: UserRole }): Promise<User> {
    const updateData: any = { ...data };
    if (data.role && typeof data.role === 'string') {
      updateData.role = data.role as UserRole;
    }
    await this.repository.update(id, updateData);
    const updated = await this.repository.findOne({ where: { id } });
    if (!updated) {
      throw new Error('Usuario no encontrado después de actualizar');
    }
    return updated;
  }

  async delete(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async exists(email: string): Promise<boolean> {
    const count = await this.repository.count({ where: { email } });
    return count > 0;
  }

  async findAll(options?: PaginationOptions): Promise<PaginatedResult<User>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.repository.findAndCount({
      select: ['id', 'email', 'firstName', 'lastName', 'role', 'createdAt', 'updatedAt'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async search(searchTerm: string, options?: PaginationOptions): Promise<PaginatedResult<User>> {
    const page = options?.page || 1;
    const limit = options?.limit || 10;
    const skip = (page - 1) * limit;

    const [data, total] = await this.repository.findAndCount({
      where: [
        { email: Like(`%${searchTerm}%`) },
        { firstName: Like(`%${searchTerm}%`) },
        { lastName: Like(`%${searchTerm}%`) },
      ],
      select: ['id', 'email', 'firstName', 'lastName', 'role', 'createdAt', 'updatedAt'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }
}

