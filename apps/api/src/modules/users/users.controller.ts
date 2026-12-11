import { Controller, Get, Patch, Body, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-user.dto';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private readonly service: UsersService) {}

  @Get('patients')
  @Roles('PROVIDER', 'ADMIN')
  @ApiOperation({ summary: 'Search patients (provider/admin only)' })
  @ApiQuery({ name: 'search', required: false })
  searchPatients(@Query('search') search?: string) {
    return this.service.searchPatients(search);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update authenticated user account details' })
  updateMe(@Request() req: { user: { id: string } }, @Body() dto: UpdateProfileDto) {
    return this.service.updateMe(req.user.id, dto);
  }
}
