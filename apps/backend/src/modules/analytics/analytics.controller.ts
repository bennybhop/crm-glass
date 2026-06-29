import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';

@ApiTags('Analytics')
@Controller('analytics')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  getDashboard() {
    return this.analyticsService.getDashboardStats();
  }

  @Get()
  @ApiOperation({ summary: 'Get analytics data' })
  getAnalytics() {
    return this.analyticsService.getAnalytics();
  }

  @Get('charts')
  @ApiOperation({ summary: 'Get dashboard charts data' })
  getCharts() {
    return this.analyticsService.getCharts();
  }
}
