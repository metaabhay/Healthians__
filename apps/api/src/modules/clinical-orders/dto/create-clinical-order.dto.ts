import { IsString, IsOptional, ValidateNested, IsBoolean, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { OrderStatus } from '@prisma/client';

export class OrganInventoryDto {
  @ApiProperty() @IsBoolean() ovaries!: boolean;
  @ApiProperty() @IsBoolean() uterus!: boolean;
  @ApiProperty() @IsBoolean() prostate!: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() breasts?: boolean;
}

export class CreateClinicalOrderDto {
  @ApiProperty() @IsString() patientId!: string;
  @ApiProperty() @IsString() packageId!: string;
  @ApiProperty() @IsString() clinicalNotes!: string;
  @ApiProperty({ type: OrganInventoryDto })
  @ValidateNested()
  @Type(() => OrganInventoryDto)
  organInventory!: OrganInventoryDto;
  @ApiPropertyOptional() @IsOptional() @IsString() bookingId?: string;
}

export class UpdateClinicalOrderStatusDto {
  @ApiProperty({ enum: OrderStatus })
  @IsEnum(OrderStatus)
  status!: OrderStatus;
}
