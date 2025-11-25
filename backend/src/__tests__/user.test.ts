import { UserService } from '../application/services/UserService';
import { UserRepository } from '../infrastructure/repositories/UserRepository';
import { User, UserRole } from '../domain/entities/User';

jest.mock('../infrastructure/repositories/UserRepository');

describe('UserService', () => {
  let userService: UserService;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockUserRepository = {
      findById: jest.fn(),
      update: jest.fn(),
    } as any;

    userService = new UserService(mockUserRepository);
  });

  describe('getProfile', () => {
    it('debe obtener el perfil del usuario sin la contraseña', async () => {
      const userId = 'user-id';
      const mockUser: User = {
        id: userId,
        email: 'test@example.com',
        password: 'hashedPassword',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.findById as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.getProfile(userId);

      expect(result.id).toBe(userId);
      expect(result.password).toBeUndefined();
    });

    it('debe lanzar error si el usuario no existe', async () => {
      const userId = 'non-existent-id';

      (mockUserRepository.findById as jest.Mock).mockResolvedValue(null);

      await expect(userService.getProfile(userId)).rejects.toThrow('Usuario no encontrado');
    });
  });

  describe('updateProfile', () => {
    it('debe actualizar el perfil del usuario', async () => {
      const userId = 'user-id';
      const updateData = {
        firstName: 'Updated',
        lastName: 'Name',
      };

      const updatedUser: User = {
        id: userId,
        email: 'test@example.com',
        password: 'hashedPassword',
        ...updateData,
        role: UserRole.USER,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (mockUserRepository.update as jest.Mock).mockResolvedValue(updatedUser);

      const result = await userService.updateProfile(userId, updateData);

      expect(result.firstName).toBe('Updated');
      expect(result.password).toBeUndefined();
    });
  });
});

