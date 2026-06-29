import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { FinanceService } from './finance.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreatePaymentDto, CreateExpenseDto } from '../campaigns/dto/campaign.dto';

@ApiTags('Finance')
@Controller('finance')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Get('payments')
  getPayments(@Query() query: PaginationDto) {
    return this.financeService.getPayments(query);
  }

  @Get('expenses')
  getExpenses(@Query() query: PaginationDto) {
    return this.financeService.getExpenses(query);
  }

  @Get('summary')
  getSummary() {
    return this.financeService.getSummary();
  }

  @Post('payments')
  createPayment(@Body() dto: CreatePaymentDto) {
    return this.financeService.createPayment(dto);
  }

  @Post('expenses')
  createExpense(@Body() dto: CreateExpenseDto) {
    return this.financeService.createExpense(dto);
  }
}
