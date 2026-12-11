import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { OrderStatus } from '@prisma/client';
import { ClinicalOrdersService } from './clinical-orders.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('ClinicalOrdersService', () => {
  const mockPrisma = {
    user: { findUnique: jest.fn() },
    testPackage: { findUnique: jest.fn() },
    clinicalOrder: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  } as unknown as PrismaService;

  let service: ClinicalOrdersService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new ClinicalOrdersService(mockPrisma);
  });

  it('throws NotFoundException when patient does not exist', async () => {
    (mockPrisma.user.findUnique as jest.Mock).mockResolvedValue(null);
    (mockPrisma.testPackage.findUnique as jest.Mock).mockResolvedValue({ id: 'pkg1' });

    await expect(
      service.createOrder('prov1', {
        patientId: 'missing',
        packageId: 'pkg1',
        clinicalNotes: 'Check hormones',
        organInventory: { ovaries: true, uterus: true, prostate: false },
      }),
    ).rejects.toThrow(NotFoundException);
  });

  it('prevents another provider from updating someone else clinical order', async () => {
    (mockPrisma.clinicalOrder.findUnique as jest.Mock).mockResolvedValue({
      id: 'co1',
      providerId: 'prov_owner',
    });

    await expect(
      service.updateStatus('co1', OrderStatus.PROCESSING, 'prov_other', 'PROVIDER'),
    ).rejects.toThrow(ForbiddenException);
  });
});
