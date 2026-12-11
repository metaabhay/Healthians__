import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { BookingService } from './booking.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('BookingService', () => {
  const mockPrisma = {
    testPackage: { findUnique: jest.fn() },
    familyMember: { findUnique: jest.fn() },
    address: { findFirst: jest.fn() },
    userHealthProfile: { findUnique: jest.fn() },
    booking: {
      create: jest.fn(),
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  } as unknown as PrismaService;

  let service: BookingService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new BookingService(mockPrisma);
  });

  it('rejects booking for an unmanaged family member', async () => {
    (mockPrisma.testPackage.findUnique as jest.Mock).mockResolvedValue({
      id: 'pkg1',
      code: 'PCOS_PANEL',
      isActive: true,
      basePrice: 249900,
      biomarkers: ['FSH'],
    });
    (mockPrisma.familyMember.findUnique as jest.Mock).mockResolvedValue(null);

    await expect(
      service.createBooking('user1', { packageCode: 'PCOS_PANEL', targetUserId: 'stranger' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('creates booking with cycle day and optimalWindow when LMP matches Day 2-3', async () => {
    (mockPrisma.testPackage.findUnique as jest.Mock).mockResolvedValue({
      id: 'pkg1',
      code: 'PCOS_PANEL',
      isActive: true,
      basePrice: 249900,
      discountedPrice: 219900,
      biomarkers: ['FSH', 'LH'],
      cycleDayGuidance: { FSH: 'Day 2-3', LH: 'Day 2-3' },
    });
    (mockPrisma.userHealthProfile.findUnique as jest.Mock).mockResolvedValue({
      id: 'prof1',
      lastMenstrualDate: new Date('2026-05-01T00:00:00Z'),
      cycleLength: 28,
    });
    (mockPrisma.booking.create as jest.Mock).mockImplementation(({ data }) => Promise.resolve(data));

    const created = await service.createBooking('user1', {
      packageCode: 'PCOS_PANEL',
      preferredDate: '2026-05-03',
      preferredTimeSlot: '09:00-10:00',
    });

    expect(created.cycleDayAtBooking).toBe(3);
    expect(created.optimalWindow).toBe(true);
    expect(created.totalAmount).toBe(219900);
    expect(created.targetUserId).toBeNull();
  });

  it('blocks cancelling already completed booking', async () => {
    (mockPrisma.booking.findFirst as jest.Mock).mockResolvedValue({
      id: 'bk1',
      status: 'COMPLETED',
    });

    await expect(service.cancelBooking('bk1', 'user1')).rejects.toThrow(BadRequestException);
  });

  it('throws NotFoundException when address does not belong to user', async () => {
    (mockPrisma.testPackage.findUnique as jest.Mock).mockResolvedValue({
      id: 'pkg1',
      code: 'PCOS_PANEL',
      isActive: true,
      basePrice: 249900,
      biomarkers: [],
    });
    (mockPrisma.address.findFirst as jest.Mock).mockResolvedValue(null);

    await expect(
      service.createBooking('user1', { packageCode: 'PCOS_PANEL', addressId: 'bad_addr' }),
    ).rejects.toThrow(NotFoundException);
  });
});
