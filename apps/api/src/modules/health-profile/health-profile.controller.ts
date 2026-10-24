import { Controller, Get, Post, Body, Param, UseGuards, Request, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { HealthProfileService } from './health-profile.service';
import { CreateHealthProfileDto } from './dto/create-health-profile.dto';
import { UpdateHealthProfileDto } from './dto/update-health-profile.dto';
import { LifeStageWizardDto } from './dto/life-stage-wizard.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('health-profile')
@Controller('health-profile')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HealthProfileController {
  constructor(private readonly service: HealthProfileService) {}

  @Get()
  @ApiOperation({ summary: 'Get current user\'s health profile' })
  async getProfile(@Request() req: any) {
    return this.service.getProfile(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create or update health profile' })
  async createOrUpdateProfile(@Request() req: any, @Body() dto: CreateHealthProfileDto) {
    return this.service.createOrUpdateProfile(req.user.id, dto);
  }

  @Post('wizard')
  @ApiOperation({ summary: 'Process life-stage wizard step' })
  async processWizard(@Request() req: any, @Body() dto: LifeStageWizardDto) {
    return this.service.processWizard(req.user.id, dto);
  }

  @Get('recommendations')
  @ApiOperation({ summary: 'Get personalized package recommendations' })
  async getRecommendations(@Request() req: any) {
    return this.service.getRecommendations(req.user.id);
  }

  @Post('calculate-cycle-day')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Calculate cycle day from LMP' })
  async calculateCycleDay(@Request() req: any, @Body() body: { lastMenstrualDate: string; cycleLength?: number }) {
    return this.service.calculateCycleDay(req.user.id, body.lastMenstrualDate, body.cycleLength);
  }
}