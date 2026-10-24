import { Controller, Post, Get, Param, Body, Patch, UseGuards, Request, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ClinicalOrdersService } from './clinical-orders.service';
import { CreateClinicalOrderDto } from './dto/create-clinical-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('clinical-orders')
@Controller('clinical-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class ClinicalOrdersController {
  constructor(private readonly service: ClinicalOrdersService) {}

  @Post()
  @Roles('PROVIDER', 'ADMIN')
  @ApiOperation({ summary: 'Create a clinical order (provider only)' })
  async createOrder(@Request() req: any, @Body() dto: CreateClinicalOrderDto) {
    return this.service.createOrder(req.user.id, dto);
  }

  @Get()
  @Roles('PROVIDER', 'ADMIN')
  @ApiOperation({ summary: 'Get provider\'s clinical orders' })
  async getOrders(@Request() req: any) {
    return this.service.getOrders(req.user.id);
  }

  @Get('patient/:patientId')
  @Roles('PROVIDER', 'ADMIN')
  @ApiOperation({ summary: 'Get clinical orders for a patient' })
  async getPatientOrders(@Param('patientId') patientId: string) {
    return this.service.getPatientOrders(patientId);
  }

  @Patch(':id/status')
  @Roles('PROVIDER', 'ADMIN')
  @ApiOperation({ summary: 'Update clinical order status' })
  async updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.service.updateStatus(id, body.status);
  }
}