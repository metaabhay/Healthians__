import { Controller, Get, Query, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PackagesService } from './packages.service';
import { PackageQueryDto } from './dto/package-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('packages')
@Controller('packages')
export class PackagesController {
  constructor(private readonly service: PackagesService) {}

  @Get()
  @ApiOperation({ summary: 'List packages with filters' })
  async findAll(@Query() query: PackageQueryDto) {
    return this.service.findAll(query);
  }

  @Get('womens-health')
  @ApiOperation({ summary: 'Get women\'s health packages' })
  async getWomensHealth() {
    return this.service.findWomensHealth();
  }

  @Get('recommended')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get personalized package recommendations' })
  async getRecommended(@Request() req: any) {
    return this.service.getRecommended(req.user.id);
  }

  @Get(':code')
  @ApiOperation({ summary: 'Get package details by code' })
  async findByCode(@Param('code') code: string) {
    return this.service.findByCode(code);
  }
}