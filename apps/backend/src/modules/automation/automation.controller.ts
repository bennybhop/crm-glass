import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AutomationService } from './automation.service';
import { CreateAutomationDto, UpdateAutomationDto } from './dto/automation.dto';

@ApiTags('Automation')
@Controller('automation')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class AutomationController {
  constructor(private automationService: AutomationService) {}

  @Get()
  findAll() {
    return this.automationService.findAll();
  }

  @Post()
  create(@Body() dto: CreateAutomationDto) {
    return this.automationService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateAutomationDto) {
    return this.automationService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.automationService.remove(id);
  }
}
