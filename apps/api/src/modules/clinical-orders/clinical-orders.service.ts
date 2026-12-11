import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { OrderStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClinicalOrderDto } from './dto/create-clinical-order.dto';

@Injectable()
export class ClinicalOrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(providerId: string, dto: CreateClinicalOrderDto) {
    const [patient, pkg] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: dto.patientId } }),
      this.prisma.testPackage.findUnique({ where: { id: dto.packageId } }),
    ]);

    if (!patient) throw new NotFoundException('Patient not found');
    if (!pkg) throw new NotFoundException('Test package not found');

    return this.prisma.clinicalOrder.create({
      data: {
        patientId: dto.patientId,
        providerId,
        packageId: dto.packageId,
        clinicalNotes: dto.clinicalNotes,
        organInventory: dto.organInventory as unknown as Prisma.InputJsonValue,
        bookingId: dto.bookingId,
      },
      include: {
        pkg: true,
        patient: { select: { id: true, name: true, email: true, gender: true } },
      },
    });
  }

  async getOrders(providerId: string) {
    return this.prisma.clinicalOrder.findMany({
      where: { providerId },
      include: { pkg: true, patient: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getPatientOrders(patientId: string) {
    return this.prisma.clinicalOrder.findMany({
      where: { patientId },
      include: { pkg: true, provider: { select: { id: true, name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: OrderStatus, actorId: string, actorRole: string) {
    const order = await this.prisma.clinicalOrder.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Clinical order not found');
    if (actorRole !== 'ADMIN' && order.providerId !== actorId) {
      throw new ForbiddenException('You can only update your own clinical orders');
    }

    return this.prisma.clinicalOrder.update({
      where: { id },
      data: { status },
      include: { pkg: true, patient: { select: { id: true, name: true, email: true } } },
    });
  }
}
