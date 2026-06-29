import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ActivityService } from './activity.service';

@ApiTags('Activity')
@Controller('activity')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class ActivityController {
  constructor(private activityService: ActivityService) {}

  @Get()
  findRecent() {
    return this.activityService.findRecent();
  }
}
