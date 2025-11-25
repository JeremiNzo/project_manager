import { User, CreateUserDTO, UpdateUserDTO } from '../entities/User';

import { PaginationOptions, PaginatedResult } from './IProjectRepository';

export interface IUserRepository {
  create(data: CreateUserDTO): Promise<User>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(options?: PaginationOptions): Promise<PaginatedResult<User>>;
  search(searchTerm: string, options?: PaginationOptions): Promise<PaginatedResult<User>>;
  update(id: string, data: UpdateUserDTO): Promise<User>;
  delete(id: string): Promise<void>;
  exists(email: string): Promise<boolean>;
}

