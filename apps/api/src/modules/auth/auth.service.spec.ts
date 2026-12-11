import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('AuthService', () => {
  const mockPrisma = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
      findUnique: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
    },
  } as unknown as PrismaService;

  const mockJwt = {
    sign: jest.fn((payload: { type: string }) => `signed_${payload.type}_token`),
    verifyAsync: jest.fn(),
  } as unknown as JwtService;

  const mockConfig = {
    get: jest.fn(() => undefined),
  } as unknown as ConfigService;

  let service: AuthService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new AuthService(mockPrisma, mockJwt, mockConfig);
  });

  it('rejects duplicate email registration', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({ id: 'u1' });
    await expect(
      service.register({ email: 'a@b.com', password: 'password123', name: 'Test' }),
    ).rejects.toThrow(ConflictException);
  });

  it('registers a user and strips passwordHash from response', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.user.create as jest.Mock).mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      passwordHash: 'hashed',
      name: 'Priya',
      role: 'USER',
    });
    (mockPrisma.refreshToken.create as jest.Mock).mockResolvedValue({});

    const res = await service.register({ email: 'A@B.com', password: 'password123', name: 'Priya' });
    expect(res.accessToken).toBe('signed_access_token');
    expect(res.refreshToken).toBe('signed_refresh_token');
    expect((res.user as unknown as Record<string, unknown>).passwordHash).toBeUndefined();
  });

  it('validates login password and rejects bad password', async () => {
    const hash = await bcrypt.hash('correctpass', 4);
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      passwordHash: hash,
      role: 'USER',
    });

    await expect(service.login({ email: 'a@b.com', password: 'wrong' })).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects access token passed to refresh endpoint and rotates valid refresh token', async () => {
    (mockJwt.verifyAsync as jest.Mock).mockResolvedValueOnce({ sub: 'u1', type: 'access' });
    await expect(service.refreshToken('fake')).rejects.toThrow(UnauthorizedException);

    (mockJwt.verifyAsync as jest.Mock).mockResolvedValueOnce({
      sub: 'u1',
      email: 'a@b.com',
      role: 'USER',
      type: 'refresh',
    });
    (mockPrisma.refreshToken.findUnique as jest.Mock).mockResolvedValue({
      id: 'rt1',
      userId: 'u1',
      expiresAt: new Date(Date.now() + 60_000),
    });
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      role: 'USER',
    });

    const rotated = await service.refreshToken('valid_rt');
    expect(mockPrisma.refreshToken.delete).toHaveBeenCalledWith({ where: { id: 'rt1' } });
    expect(rotated.accessToken).toBe('signed_access_token');
  });
});
