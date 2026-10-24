import { ApiProperty } from '@nestjs/swagger';

export class OptimalSlotDto {
  @ApiProperty() id!: string;
  @ApiProperty() startTime!: string;
  @ApiProperty() endTime!: string;
  @ApiProperty() date!: string;
  @ApiProperty() phlebotomistId!: string;
  @ApiProperty() biomarkerSuitability!: Record<string, 'OPTIMAL' | 'ACCEPTABLE' | 'SUBOPTIMAL'>;
}