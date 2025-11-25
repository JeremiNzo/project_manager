import { AuthService } from '../application/services/AuthService';
import { UserRepository } from '../infrastructure/repositories/UserRepository';
import { User, UserRole } from '../domain/entities/User';
import bcrypt from 'bcryptjs';

jest.mock('../infrastructure/repositories/UserRepository');
jest.mock('bcryptjs');

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<UserRepository>;
  const jwtSecret = 'test-secret';
  const jwtExpiresIn = '1h';

  beforeEach(() => {
    mockUserRepository = {
      findByEmail: jest.fn(),
      create: jest.fn(),
    } as any;

    authService = new AuthService(mockUserRepository, jwtSecret, jwtExpiresIn);
  });

  describe('register', () => {
    it('debe registrar un nuevo usuario exitosamente', async () => {
      const userData = {
        email: 'test@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');
      (mockUserRepository.create as jest.Mock).mockResolvedValue({
        id: 'user-id',
        ...userData,
        password: 'hashedPassword',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await authService.register(userData);

      expect(result.user.email).toBe(userData.email);
      expect(result.token).toBeDefined();
      expect(result.user.password).toBeUndefined();
    });

    it('debe lanzar error si el email ya está registrado', async () => {
      const userData = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Test',
        lastName: 'User',
      };

      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue({
        id: 'existing-id',
        email: 'existing@example.com',
        password: 'hashed',
        firstName: 'Existing',
        lastName: 'User',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(authService.register(userData)).rejects.toThrow('El email ya está registrado');
    });
  });

  describe('login', () => {
    it('debe iniciar sesión exitosamente con credenciales válidas', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockUser: User = {
        id: 'user-id',
        email: 'test@example.com',
        password: 'hashedPassword',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.login(loginData);

      expect(result.user.email).toBe(loginData.email);
      expect(result.token).toBeDefined();
      expect(result.user.password).toBeUndefined();
    });

    it('debe lanzar error con credenciales inválidas', async () => {
      const loginData = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      (mockUserRepository.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(authService.login(loginData)).rejects.toThrow('Credenciales inválidas');
    });
  });
});

