import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UserRole } from '@crm/shared';

@ApiTags('Roles')
@Controller('roles')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class RolesController {
  @Get()
  @ApiOperation({ summary: 'Get all roles' })
  findAll() {
    return {
      success: true,
      data: Object.values(UserRole).map((role) => ({
        id: role,
        name: role,
        description: `${role.replace('_', ' ')} role`,
      })),
    };
  }
}
