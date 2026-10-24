import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { LabInterpretationDto } from './dto/lab-interpretation.dto';
import { createHmac } from 'crypto';

@Injectable()
export class LabIntegrationService {
  constructor(private prisma: PrismaService) {}

  async receiveInterpretation(dto: LabInterpretationDto, signature?: string) {
    // Verify HMAC signature if provided
    if (signature && process.env.LAB_WEBHOOK_SECRET) {
      const expectedSignature = createHmac('sha256', process.env.LAB_WEBHOOK_SECRET)
        .update(JSON.stringify(dto))
        .digest('hex');
      if (signature !== expectedSignature) {
        throw new Error('Invalid webhook signature');
      }
    }

    // Store interpretation
    const interpretation = await this.prisma.labInterpretation.create({
      data: {
        bookingId: dto.bookingId,
        reportId: dto.reportId,
        payload: dto as any,
      },
    });

    // Update booking status
    await this.prisma.booking.update({
      where: { id: dto.bookingId },
      data: { status: 'COMPLETED' },
    });

    return interpretation;
  }

  async getInterpretation(bookingId: string) {
    return this.prisma.labInterpretation.findUnique({ where: { bookingId } });
  }
}