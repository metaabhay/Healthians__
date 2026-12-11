import {
  IsOptional,
  IsEnum,
  IsString,
  IsDateString,
  IsInt,
  Min,
  Max,
  IsArray,
  ValidateNested,
  IsBoolean,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum Gender {
  FEMALE = 'FEMALE',
  MALE = 'MALE',
  NON_BINARY = 'NON_BINARY',
  PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY',
  TRANSGENDER = 'TRANSGENDER',
}
export enum LifeStage {
  REPRODUCTIVE = 'REPRODUCTIVE',
  PRECONCEPTION = 'PRECONCEPTION',
  PREGNANT = 'PREGNANT',
  POSTPARTUM = 'POSTPARTUM',
  PERIMENOPAUSE = 'PERIMENOPAUSE',
  POSTMENOPAUSE = 'POSTMENOPAUSE',
}
export enum MenstrualStatus {
  REGULAR = 'REGULAR',
  IRREGULAR = 'IRREGULAR',
  PERIMENOPAUSE = 'PERIMENOPAUSE',
  POSTMENOPAUSE = 'POSTMENOPAUSE',
  NOT_APPLICABLE = 'NOT_APPLICABLE',
}
export enum PregnancyStatus {
  NOT_PREGNANT = 'NOT_PREGNANT',
  TRIMESTER_1 = 'TRIMESTER_1',
  TRIMESTER_2 = 'TRIMESTER_2',
  TRIMESTER_3 = 'TRIMESTER_3',
}

export class PrivacyFlagsDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() discreetPackaging?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() privateResults?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() noSensitiveMarketing?: boolean;
  @ApiPropertyOptional({ description: 'Optional 4-6 digit PIN for private reports' })
  @IsOptional()
  @IsString()
  @Matches(/^\d{4,6}$/, { message: 'PIN must be 4 to 6 digits' })
  pin?: string;
}

export class VerifyPinDto {
  @IsString()
  @Matches(/^\d{4,6}$/, { message: 'PIN must be 4 to 6 digits' })
  pin!: string;
}

export class CreateHealthProfileDto {
  @ApiPropertyOptional({ example: '1995-03-15' }) @IsOptional() @IsDateString() dateOfBirth?: string;
  @ApiPropertyOptional({ enum: Gender }) @IsOptional() @IsEnum(Gender) gender?: Gender;
  @ApiPropertyOptional({ enum: LifeStage }) @IsOptional() @IsEnum(LifeStage) lifeStage?: LifeStage;
  @ApiPropertyOptional({ enum: MenstrualStatus })
  @IsOptional()
  @IsEnum(MenstrualStatus)
  menstrualStatus?: MenstrualStatus;
  @ApiPropertyOptional({ example: '2024-08-15' })
  @IsOptional()
  @IsDateString()
  lastMenstrualDate?: string;
  @ApiPropertyOptional({ minimum: 21, maximum: 45 })
  @IsOptional()
  @IsInt()
  @Min(21)
  @Max(45)
  cycleLength?: number;
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  conditions?: string[];
  @ApiPropertyOptional({ enum: PregnancyStatus })
  @IsOptional()
  @IsEnum(PregnancyStatus)
  pregnancyStatus?: PregnancyStatus;
  @ApiPropertyOptional({ example: '2025-03-01' }) @IsOptional() @IsDateString() dueDate?: string;
  @ApiPropertyOptional({ type: PrivacyFlagsDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => PrivacyFlagsDto)
  privacyFlags?: PrivacyFlagsDto;
}
