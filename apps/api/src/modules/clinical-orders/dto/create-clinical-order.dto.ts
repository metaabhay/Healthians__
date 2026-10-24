import { IsString, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OrganInventoryDto {
  @ApiProperty() ovaries!: boolean;
  @ApiProperty() uterus!: boolean;
  @ApiProperty() prostate!: boolean;
  @ApiPropertyOptional() @IsOptional() breasts?: boolean;
}

export class CreateClinicalOrderDto {
  @ApiProperty() @IsString() patientId!: string;
  @ApiProperty() @IsString() packageId!: string;
  @ApiProperty() @IsString() clinicalNotes!: string;
  @ApiProperty({ type: OrganInventoryDto }) @ValidateNested() @Type(() => OrganInventoryDto) organInventory!: OrganInventoryDto;
  @ApiPropertyOptional() @IsOptional() @IsString() bookingId?: string;
}