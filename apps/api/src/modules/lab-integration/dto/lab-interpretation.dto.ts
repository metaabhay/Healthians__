import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsArray,
  ValidateNested,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum BiomarkerFlag {
  LOW = 'LOW',
  HIGH = 'HIGH',
  CRITICAL_LOW = 'CRITICAL_LOW',
  CRITICAL_HIGH = 'CRITICAL_HIGH',
  NORMAL = 'NORMAL',
}

export enum SeverityLevel {
  INFO = 'INFO',
  MILD = 'MILD',
  MODERATE = 'MODERATE',
  SEVERE = 'SEVERE',
}

export class ReferenceRangeDto {
  @ApiProperty() @IsNumber() min!: number;
  @ApiProperty() @IsNumber() max!: number;
  @ApiPropertyOptional() @IsOptional() @IsString() context?: string;
}

export class TrendPointDto {
  @ApiProperty() @IsDateString() date!: string;
  @ApiProperty() @IsNumber() value!: number;
}

export class BiomarkerInterpretationDto {
  @ApiProperty() @IsString() biomarkerCode!: string;
  @ApiProperty() @IsNumber() value!: number;
  @ApiProperty() @IsString() unit!: string;
  @ApiProperty({ type: ReferenceRangeDto })
  @ValidateNested()
  @Type(() => ReferenceRangeDto)
  referenceRange!: ReferenceRangeDto;
  @ApiPropertyOptional({ enum: BiomarkerFlag })
  @IsOptional()
  @IsEnum(BiomarkerFlag)
  flag?: BiomarkerFlag;
  @ApiProperty() @IsString() interpretation!: string;
  @ApiProperty({ enum: SeverityLevel }) @IsEnum(SeverityLevel) severity!: SeverityLevel;
  @ApiProperty({ type: [String] }) @IsArray() @IsString({ each: true }) actionItems!: string[];
  @ApiPropertyOptional() @IsOptional() @IsNumber() cycleDayContext?: number;
  @ApiPropertyOptional({ type: [TrendPointDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TrendPointDto)
  trend?: TrendPointDto[];
}

export class LabInterpretationDto {
  @ApiProperty() @IsString() bookingId!: string;
  @ApiProperty() @IsString() reportId!: string;
  @ApiProperty({ type: [BiomarkerInterpretationDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BiomarkerInterpretationDto)
  interpretations!: BiomarkerInterpretationDto[];
  @ApiProperty() @IsDateString() generatedAt!: string;
}
