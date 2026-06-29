import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PublicService } from './public.service';
import { PublicRegisterDto, PublicBookingDto } from './dto/public.dto';

@ApiTags('Public')
@Controller('public')
export class PublicController {
  constructor(private publicService: PublicService) {}

  @Get('services')
  getServices() {
    return this.publicService.getServices();
  }

  @Get('employees')
  getEmployees(@Query('serviceId') serviceId?: string) {
    return this.publicService.getEmployees(serviceId);
  }

  @Post('register')
  register(@Body() dto: PublicRegisterDto) {
    return this.publicService.register(dto);
  }

  @Post('book')
  book(@Body() dto: PublicBookingDto) {
    return this.publicService.book(dto);
  }
}
