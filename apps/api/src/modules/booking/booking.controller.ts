import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Query,
  UseGuards,
  Request,
  Delete,
  Patch,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { BookingService } from './booking.service';
import { CreateBookingDto, RescheduleBookingDto, ConfirmPaymentDto } from './dto/create-booking.dto';
import { CalculateCycleDayDto } from './dto/calculate-cycle-day.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('bookings')
@Controller('bookings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BookingController {
  constructor(private readonly service: BookingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  async createBooking(@Request() req: { user: { id: string } }, @Body() dto: CreateBookingDto) {
    return this.service.createBooking(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user\'s bookings' })
  async getUserBookings(@Request() req: { user: { id: string } }) {
    return this.service.getUserBookings(req.user.id);
  }

  @Post('calculate-cycle-day')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Calculate cycle day from LMP' })
  async calculateCycleDay(
    @Request() req: { user: { id: string } },
    @Body() dto: CalculateCycleDayDto,
  ) {
    return this.service.calculateCycleDay(req.user.id, dto);
  }

  @Get('optimal-slots/:packageCode')
  @ApiOperation({ summary: 'Get cycle-aware optimal slots for a package' })
  @ApiQuery({ name: 'lmp', required: false })
  @ApiQuery({ name: 'cycleLength', required: false })
  async getOptimalSlots(
    @Request() req: { user: { id: string } },
    @Param('packageCode') packageCode: string,
    @Query('lmp') lmp?: string,
    @Query('cycleLength') cycleLength?: string,
  ) {
    return this.service.getOptimalSlots(
      packageCode,
      req.user.id,
      lmp,
      cycleLength ? Number(cycleLength) : undefined,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking details' })
  async getBooking(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.service.getBooking(id, req.user.id);
  }

  @Post(':id/pay')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm payment for a booking' })
  async confirmPayment(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() dto: ConfirmPaymentDto,
  ) {
    return this.service.confirmPayment(id, req.user.id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a booking' })
  async cancelBooking(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.service.cancelBooking(id, req.user.id);
  }

  @Patch(':id/reschedule')
  @ApiOperation({ summary: 'Reschedule a booking' })
  async rescheduleBooking(
    @Request() req: { user: { id: string } },
    @Param('id') id: string,
    @Body() body: RescheduleBookingDto,
  ) {
    return this.service.rescheduleBooking(id, req.user.id, body.newDate, body.newTimeSlot);
  }
}
