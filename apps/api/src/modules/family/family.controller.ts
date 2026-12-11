import { Controller, Get, Post, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { FamilyService } from './family.service';
import { AddFamilyMemberDto } from './dto/family.dto';

@ApiTags('family')
@Controller('family')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class FamilyController {
  constructor(private readonly service: FamilyService) {}

  @Get()
  @ApiOperation({ summary: 'List family members' })
  list(@Request() req: { user: { id: string } }) {
    return this.service.list(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Add a family member' })
  add(@Request() req: { user: { id: string } }, @Body() dto: AddFamilyMemberDto) {
    return this.service.addMember(req.user.id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a family member' })
  remove(@Request() req: { user: { id: string } }, @Param('id') id: string) {
    return this.service.removeMember(id, req.user.id);
  }
}
