import { IsString, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty() @IsString() packageCode!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() targetUserId?: string;
  @ApiPropertyOptional({ example: '2024-08-20' }) @IsOptional() @IsDateString() preferredDate?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() preferredTimeSlot?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() addressId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}

export class RescheduleBookingDto {
  @ApiProperty({ example: '2024-08-25' }) @IsDateString() newDate!: string;
  @ApiProperty({ example: '09:00-10:00' }) @IsString() newTimeSlot!: string;
}

export class ConfirmPaymentDto {
  @ApiPropertyOptional() @IsOptional() @IsString() paymentMethod?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() paymentId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() orderId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() signature?: string;
}
