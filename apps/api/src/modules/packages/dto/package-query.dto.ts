import { IsOptional, IsEnum, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export enum PackageCategory { GENERAL = 'GENERAL', WOMENS_HEALTH = 'WOMENS_HEALTH', PREGNANCY = 'PREGNANCY', FERTILITY = 'FERTILITY', MENOPAUSE = 'MENOPAUSE', CONDITION_SPECIFIC = 'CONDITION_SPECIFIC' }
export enum LifeStage { REPRODUCTIVE = 'REPRODUCTIVE', PRECONCEPTION = 'PRECONCEPTION', PREGNANT = 'PREGNANT', POSTPARTUM = 'POSTPARTUM', PERIMENOPAUSE = 'PERIMENOPAUSE', POSTMENOPAUSE = 'POSTMENOPAUSE' }
export enum Gender { FEMALE = 'FEMALE', MALE = 'MALE', NON_BINARY = 'NON_BINARY', PREFER_NOT_TO_SAY = 'PREFER_NOT_TO_SAY', TRANSGENDER = 'TRANSGENDER' }

export class PackageQueryDto {
  @ApiPropertyOptional({ enum: PackageCategory }) @IsOptional() @IsEnum(PackageCategory) category?: PackageCategory;
  @ApiPropertyOptional({ enum: LifeStage }) @IsOptional() @IsEnum(LifeStage) lifeStage?: LifeStage;
  @ApiPropertyOptional({ enum: Gender }) @IsOptional() @IsEnum(Gender) gender?: Gender;
  @ApiPropertyOptional() @IsOptional() @IsString() search?: string;
}