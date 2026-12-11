import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
import { LabIntegrationService } from './lab-integration.service';
import { PrismaService } from '../../prisma/prisma.service';
import { LabInterpretationDto } from './dto/lab-interpretation.dto';

describe('LabIntegrationService', () => {
  const secret = 'test-webhook-secret';
  const mockPrisma = {
    booking: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    labInterpretation: {
      upsert: jest.fn(),
    },
  } as unknown as PrismaService;

  const mockConfig = {
    get: jest.fn((key: string) => (key === 'LAB_WEBHOOK_SECRET' ? secret : undefined)),
  } as unknown as ConfigService;

  let service: LabIntegrationService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new LabIntegrationService(mockPrisma, mockConfig);
  });

  const sampleDto: LabInterpretationDto = {
    bookingId: 'bk_1',
    reportId: 'rep_1',
    interpretations: [],
    generatedAt: '2026-12-01T10:00:00Z',
  };

  it('rejects webhook calls without signature when secret is configured', async () => {
    await expect(service.receiveInterpretation(sampleDto, undefined)).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejects webhook calls with invalid HMAC signature', async () => {
    await expect(
      service.receiveInterpretation(sampleDto, 'deadbeef', Buffer.from(JSON.stringify(sampleDto))),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('accepts valid HMAC signature and marks booking COMPLETED', async () => {
    const raw = Buffer.from(JSON.stringify(sampleDto));
    const sig = createHmac('sha256', secret).update(raw).digest('hex');

    (mockPrisma.booking.findUnique as jest.Mock).mockResolvedValue({ id: 'bk_1' });
    (mockPrisma.labInterpretation.upsert as jest.Mock).mockResolvedValue({ id: 'int_1', ...sampleDto });
    (mockPrisma.booking.update as jest.Mock).mockResolvedValue({ id: 'bk_1', status: 'COMPLETED' });

    const res = await service.receiveInterpretation(sampleDto, sig, raw);
    expect(res.id).toBe('int_1');
    expect(mockPrisma.booking.update).toHaveBeenCalledWith({
      where: { id: 'bk_1' },
      data: { status: 'COMPLETED' },
    });
  });

  it('blocks users from viewing another user report', async () => {
    (mockPrisma.booking.findUnique as jest.Mock).mockResolvedValue({
      id: 'bk_1',
      userId: 'user_owner',
      targetUserId: null,
      labInterpretation: { id: 'int_1' },
      clinicalOrder: null,
    });

    await expect(service.getInterpretation('bk_1', 'user_other', 'USER')).rejects.toThrow(
      ForbiddenException,
    );
  });
});
