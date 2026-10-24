import { Controller, Post, Get, Param, Body, Query, UseGuards, Request, Delete, Patch, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { CalculateCycleDayDto } from './dto/calculate-cycle-day.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('booking')
@Controller('bookings')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BookingController {
  constructor(private readonly service: BookingService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new booking' })
  async createBooking(@Request() req: any, @Body() dto: CreateBookingDto) {
    return this.service.createBooking(req.user.id, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get user\'s bookings' })
  async getUserBookings(@Request() req: any) {
    return this.service.getUserBookings(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get booking details' })
  async getBooking(@Request() req: any, @Param('id') id: string) {
    return this.service.getBooking(id, req.user.id);
  }

  @Post('calculate-cycle-day')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Calculate cycle day from LMP' })
  async calculateCycleDay(@Request() req: any, @Body() dto: CalculateCycleDayDto) {
    return this.service.calculateCycleDay(req.user.id, dto);
  }

  @Get('optimal-slots/:packageCode')
  @ApiOperation({ summary: 'Get optimal slots for a package' })
  async getOptimalSlots(@Param('packageCode') packageCode: string) {
    return this.service.getOptimalSlots(packageCode);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a booking' })
  async cancelBooking(@Request() req: any, @Param('id') id: string) {
    return this.service.cancelBooking(id, req.user.id);
  }

  @Patch(':id/reschedule')
  @ApiOperation({ summary: 'Reschedule a booking' })
  async rescheduleBooking(@Request() req: any, @Param('id') id: string, @Body() body: { newDate: string; newTimeSlot: string }) {
    return this.service.rescheduleBooking(id, req.user.id, body.newDate, body.newTimeSlot);
  }
}