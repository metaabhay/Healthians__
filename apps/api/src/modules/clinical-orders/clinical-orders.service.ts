import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClinicalOrderDto } from './dto/create-clinical-order.dto';

@Injectable()
export class ClinicalOrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(providerId: string, dto: CreateClinicalOrderDto) {
    return this.prisma.clinicalOrder.create({
      data: {
        patientId: dto.patientId,
        providerId,
        packageId: dto.packageId,
        clinicalNotes: dto.clinicalNotes,
        organInventory: dto.organInventory as any,
        bookingId: dto.bookingId,
      },
      include: { pkg: true, patient: true },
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

  async updateStatus(id: string, status: string) {
    return this.prisma.clinicalOrder.update({ where: { id }, data: { status } });
  }
}