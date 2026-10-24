import { Controller, Post, Get, Param, Body, Headers, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { LabIntegrationService } from './lab-integration.service';
import { LabInterpretationDto } from './dto/lab-interpretation.dto';
import { LabApiKeyGuard } from '../../common/guards/lab-api-key.guard';

@ApiTags('lab-integration')
@Controller('lab')
export class LabIntegrationController {
  constructor(private readonly service: LabIntegrationService) {}

  @Post('interpretation')
  @UseGuards(LabApiKeyGuard)
  @ApiOperation({ summary: 'Receive lab interpretation webhook' })
  @ApiHeader({ name: 'X-Lab-API-Key', required: true })
  @ApiHeader({ name: 'X-Lab-Signature', required: false })
  async receiveInterpretation(
    @Body() dto: LabInterpretationDto,
    @Headers('x-lab-signature') signature: string | undefined,
  ) {
    return this.service.receiveInterpretation(dto, signature);
  }
}

@ApiTags('reports')
@Controller('reports')
@UseGuards()
export class ReportsController {
  constructor(private readonly service: LabIntegrationService) {}

  @Get(':bookingId/interpretation')
  @ApiOperation({ summary: 'Get lab interpretation for a booking' })
  async getInterpretation(@Param('bookingId') bookingId: string) {
    return this.service.getInterpretation(bookingId);
  }
}