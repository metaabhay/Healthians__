import { IsString, IsOptional, IsEmail, IsEnum, IsDateString, IsBoolean } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Gender } from '@prisma/client';

export class AddFamilyMemberDto {
  @ApiProperty({ example: 'Ananya Sharma' }) @IsString() name!: string;
  @ApiProperty({ example: 'Sister' }) @IsString() relationship!: string;
  @ApiPropertyOptional({ example: 'ananya@example.com' }) @IsOptional() @IsEmail() email?: string;
  @ApiPropertyOptional({ enum: Gender }) @IsOptional() @IsEnum(Gender) gender?: Gender;
  @ApiPropertyOptional({ example: '1998-05-12' }) @IsOptional() @IsDateString() dateOfBirth?: string;
  @ApiPropertyOptional({ default: true }) @IsOptional() @IsBoolean() canManage?: boolean;
}
