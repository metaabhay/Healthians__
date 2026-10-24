import { IsOptional, IsEnum, IsString, IsNumber, IsArray, IsBoolean, ValidateNested, IsDateString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum WizardStep { STEP_1 = 1, STEP_2 = 2, STEP_3 = 3, STEP_4 = 4 }
export enum WizardGoal { WELLNESS = 'WELLNESS', TRYING_TO_CONCEIVE = 'TRYING_TO_CONCEIVE', PREGNANT = 'PREGNANT', POSTPARTUM = 'POSTPARTUM', MANAGING_CONDITION = 'MANAGING_CONDITION' }
export enum WizardTrimester { TRIMESTER_1 = 'TRIMESTER_1', TRIMESTER_2 = 'TRIMESTER_2', TRIMESTER_3 = 'TRIMESTER_3' }

export class LifeStageWizardStep1Dto {
  @ApiProperty({ minimum: 10, maximum: 100 }) @IsNumber() age!: number;
  @ApiPropertyOptional({ enum: ['REGULAR', 'IRREGULAR', 'PERIMENOPAUSE', 'POSTMENOPAUSE', 'NOT_APPLICABLE'] }) @IsOptional() @IsEnum(['REGULAR', 'IRREGULAR', 'PERIMENOPAUSE', 'POSTMENOPAUSE', 'NOT_APPLICABLE']) menstrualStatus?: string;
  @ApiPropertyOptional({ example: '2024-08-15' }) @IsOptional() @IsDateString() lastMenstrualDate?: string;
  @ApiPropertyOptional({ minimum: 21, maximum: 45 }) @IsOptional() @IsNumber() cycleLength?: number;
}

export class LifeStageWizardStep2Dto {
  @ApiPropertyOptional({ enum: ['REPRODUCTIVE', 'PRECONCEPTION', 'PREGNANT', 'POSTPARTUM', 'PERIMENOPAUSE', 'POSTMENOPAUSE'] }) @IsOptional() @IsEnum(['REPRODUCTIVE', 'PRECONCEPTION', 'PREGNANT', 'POSTPARTUM', 'PERIMENOPAUSE', 'POSTMENOPAUSE']) lifeStage?: string;
  @ApiPropertyOptional({ enum: WizardGoal }) @IsOptional() @IsEnum(WizardGoal) goal?: WizardGoal;
  @ApiPropertyOptional({ enum: WizardTrimester }) @IsOptional() @IsEnum(WizardTrimester) pregnancyTrimester?: WizardTrimester;
}

export class LifeStageWizardStep3Dto {
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() @IsString({ each: true }) conditions?: string[];
}

export class LifeStageWizardStep4Dto {
  @ApiProperty() @IsString() summary!: string;
  @ApiProperty({ type: [String] }) @IsArray() @IsString({ each: true }) recommendedPackages!: string[];
}

export class LifeStageWizardDto {
  @ApiProperty({ enum: WizardStep }) @IsEnum(WizardStep) step!: WizardStep;
  @ApiPropertyOptional({ type: LifeStageWizardStep1Dto }) @IsOptional() @ValidateNested() @Type(() => LifeStageWizardStep1Dto) step1?: LifeStageWizardStep1Dto;
  @ApiPropertyOptional({ type: LifeStageWizardStep2Dto }) @IsOptional() @ValidateNested() @Type(() => LifeStageWizardStep2Dto) step2?: LifeStageWizardStep2Dto;
  @ApiPropertyOptional({ type: LifeStageWizardStep3Dto }) @IsOptional() @ValidateNested() @Type(() => LifeStageWizardStep3Dto) step3?: LifeStageWizardStep3Dto;
  @ApiPropertyOptional({ type: LifeStageWizardStep4Dto }) @IsOptional() @ValidateNested() @Type(() => LifeStageWizardStep4Dto) step4?: LifeStageWizardStep4Dto;
}