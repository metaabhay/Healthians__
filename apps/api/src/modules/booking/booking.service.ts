import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CalculateCycleDayDto } from './dto/calculate-cycle-day.dto';

@Injectable()
export class BookingService {
  constructor(private prisma: PrismaService) {}

  async createBooking(userId: string, dto: CreateBookingDto) {
    const pkg = await this.prisma.testPackage.findUnique({ where: { code: dto.packageCode } });
    if (!pkg || !pkg.isActive) throw new NotFoundException('Package not found');

    const profile = await this.prisma.userHealthProfile.findUnique({ where: { userId } });
    let cycleDayAtBooking: number | null = null;
    let optimalWindow = false;

    if (dto.preferredDate && profile?.lastMenstrualDate) {
      const lmp = new Date(profile.lastMenstrualDate);
      const bookingDate = new Date(dto.preferredDate);
      const diffDays = Math.floor((bookingDate.getTime() - lmp.getTime()) / (1000 * 60 * 60 * 24));
      cycleDayAtBooking = ((diffDays % (profile.cycleLength || 28)) + (profile.cycleLength || 28)) % (profile.cycleLength || 28) + 1;

      if (pkg.cycleDayGuidance) {
        optimalWindow = Object.entries(pkg.cycleDayGuidance).some(([bio, guidance]) => {
          if (guidance.includes('Day 2-3') && cycleDayAtBooking! <= 3) return true;
          if (guidance.includes('Day 21') && cycleDayAtBooking! >= 19 && cycleDayAtBooking! <= 23) return true;
          return false;
        });
      }
    }

    const booking = await this.prisma.booking.create({
      data: {
        userId,
        packageId: pkg.id,
        targetUserId: dto.addressId,
        scheduledAt: dto.preferredDate ? new Date(dto.preferredDate) : null,
        addressId: dto.addressId,
        totalAmount: pkg.discountedPrice || pkg.basePrice,
        cycleDayAtBooking: cycleDayAtBooking || undefined,
        optimalWindow,
        healthProfileId: profile?.id,
        notes: dto.notes,
      },
      include: { pkg: true },
    });

    return booking;
  }

  async getBooking(id: string, userId: string) {
    return this.prisma.booking.findFirst({ where: { id, userId }, include: { pkg: true, address: true } });
  }

  async getUserBookings(userId: string) {
    return this.prisma.booking.findMany({ where: { userId }, include: { pkg: true }, orderBy: { createdAt: 'desc' } });
  }

  async cancelBooking(id: string, userId: string) {
    const booking = await this.prisma.booking.findFirst({ where: { id, userId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (['COMPLETED', 'CANCELLED'].includes(booking.status)) throw new BadRequestException('Cannot cancel this booking');
    return this.prisma.booking.update({ where: { id }, data: { status: 'CANCELLED' } });
  }

  async rescheduleBooking(id: string, userId: string, newDate: string, newTimeSlot: string) {
    const booking = await this.prisma.booking.findFirst({ where: { id, userId } });
    if (!booking) throw new NotFoundException('Booking not found');
    return this.prisma.booking.update({ where: { id }, data: { scheduledAt: new Date(newDate), notes: `${booking.notes || ''}\nRescheduled to ${newDate} ${newTimeSlot}`.trim() } });
  }

  async calculateCycleDay(userId: string, dto: CalculateCycleDayDto) {
    const lmp = new Date(dto.lastMenstrualDate);
    const today = new Date();
    const diffTime = today.getTime() - lmp.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const cycleLength = dto.cycleLength || 28;
    const cycleDay = ((diffDays % cycleLength) + cycleLength) % cycleLength + 1;
    const phase = this.getCyclePhase(cycleDay, cycleLength);

    const biomarkers = ['FSH', 'LH', 'TESTOSTERONE', 'DHEA_S', 'AMH', 'ESTRADIOL', 'PROGESTERONE', 'TSH'];
    const optimal: string[] = [];
    const suboptimal: string[] = [];

    const guidance: Record<string, string> = {
      FSH: 'Day 2-3', LH: 'Day 2-3', ESTRADIOL: 'Day 2-3', PROGESTERONE: 'Day 21±2',
      AMH: 'Any day', TESTOSTERONE: 'Any day', DHEA_S: 'Any day', TSH: 'Any day',
    };

    biomarkers.forEach(bio => {
      const g = guidance[bio];
      if (!g || g === 'Any day') optimal.push(bio);
      else if (g.includes('Day 2-3') && cycleDay <= 3) optimal.push(bio);
      else if (g.includes('Day 21') && cycleDay >= 19 && cycleDay <= 23) optimal.push(bio);
      else suboptimal.push(bio);
    });

    return { cycleDay, phase, optimalBiomarkers: optimal, suboptimalBiomarkers: suboptimal, anyDayBiomarkers: optimal.filter(b => !['FSH', 'LH', 'ESTRADIOL', 'PROGESTERONE'].includes(b)) };
  }

  async getOptimalSlots(packageCode: string) {
    const pkg = await this.prisma.testPackage.findUnique({ where: { code: packageCode } });
    if (!pkg) throw new NotFoundException('Package not found');

    // Mock slots - in real app, query phlebotomist availability
    const slots = [
      { id: '1', startTime: '09:00', endTime: '10:00', date: new Date(Date.now() + 86400000).toISOString().split('T')[0], phlebotomistId: 'phleb-1' },
      { id: '2', startTime: '10:00', endTime: '11:00', date: new Date(Date.now() + 86400000).toISOString().split('T')[0], phlebotomistId: 'phleb-2' },
      { id: '3', startTime: '14:00', endTime: '15:00', date: new Date(Date.now() + 2*86400000).toISOString().split('T')[0], phlebotomistId: 'phleb-1' },
    ];

    return slots.map(slot => ({
      ...slot,
      biomarkerSuitability: pkg.biomarkers.reduce((acc, bio) => {
        const guidance = pkg.cycleDayGuidance?.[bio];
        if (!guidance || guidance === 'Any day') acc[bio] = 'ACCEPTABLE';
        else if (guidance.includes('Day 2-3')) acc[bio] = 'OPTIMAL';
        else if (guidance.includes('Day 21')) acc[bio] = 'SUBOPTIMAL';
        else acc[bio] = 'ACCEPTABLE';
        return acc;
      }, {} as Record<string, 'OPTIMAL' | 'ACCEPTABLE' | 'SUBOPTIMAL'>),
    }));
  }

  private getCyclePhase(day: number, length = 28): string {
    if (day <= 5) return 'MENSTRUAL';
    if (day <= 14) return 'FOLLICULAR';
    if (day <= 17) return 'OVULATORY';
    return 'LUTEAL';
  }
}