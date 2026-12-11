import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Headers,
  UseGuards,
  Req,
  Res,
  Request,
  RawBodyRequest,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import { Response, Request as ExpressRequest } from 'express';
import { LabIntegrationService } from './lab-integration.service';
import { LabInterpretationDto } from './dto/lab-interpretation.dto';
import { LabApiKeyGuard } from '../../common/guards/lab-api-key.guard';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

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
    @Req() req: RawBodyRequest<ExpressRequest>,
    @Body() dto: LabInterpretationDto,
    @Headers('x-lab-signature') signature: string | undefined,
  ) {
    return this.service.receiveInterpretation(dto, signature, req.rawBody);
  }
}

@ApiTags('reports')
@Controller('reports')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ReportsController {
  constructor(private readonly service: LabIntegrationService) {}

  @Get()
  @ApiOperation({ summary: 'List authenticated user lab reports' })
  async listMyReports(@Request() req: { user: { id: string } }) {
    return this.service.getUserReports(req.user.id);
  }

  @Get(':bookingId')
  @ApiOperation({ summary: 'Get report summary for a booking' })
  async getReport(
    @Request() req: { user: { id: string; role: string } },
    @Param('bookingId') bookingId: string,
  ) {
    return this.service.getReportSummary(bookingId, req.user.id, req.user.role);
  }

  @Get(':bookingId/interpretation')
  @ApiOperation({ summary: 'Get lab interpretation for a booking' })
  async getInterpretation(
    @Request() req: { user: { id: string; role: string } },
    @Param('bookingId') bookingId: string,
  ) {
    return this.service.getInterpretation(bookingId, req.user.id, req.user.role);
  }

  @Get(':bookingId/download')
  @ApiOperation({ summary: 'Download lab report PDF' })
  async downloadReport(
    @Request() req: { user: { id: string; role: string } },
    @Param('bookingId') bookingId: string,
    @Res() res: Response,
  ) {
    const pdf = await this.service.generateReportPdf(bookingId, req.user.id, req.user.role);
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="healthians-report-${bookingId}.pdf"`,
      'Content-Length': pdf.length,
    });
    res.send(pdf);
  }
}
