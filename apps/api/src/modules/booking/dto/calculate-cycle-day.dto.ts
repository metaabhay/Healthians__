import { IsDateString, IsOptional, IsInt, Min, Max } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CalculateCycleDayDto {
  @ApiProperty({ example: '2024-08-15' }) @IsDateString() lastMenstrualDate!: string;
  @ApiPropertyOptional({ minimum: 21, maximum: 45, default: 28 }) @IsOptional() @IsInt() @Min(21) @Max(45) cycleLength?: number = 28;
}