import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Payment, PaymentDocument } from './schemas/payment.schema';
import { Expense, ExpenseDocument } from './schemas/expense.schema';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { CreatePaymentDto, CreateExpenseDto } from '../campaigns/dto/campaign.dto';
import { ActivityService } from '../activity/activity.service';
import { PaymentStatus } from '@crm/shared';

@Injectable()
export class FinanceService {
  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
    private activityService: ActivityService,
  ) {}

  async getPayments(query: PaginationDto) {
    const { page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.paymentModel.find().populate('clientId', 'fullName').skip(skip).limit(limit).sort({ date: -1 }),
      this.paymentModel.countDocuments(),
    ]);
    return { success: true, data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getExpenses(query: PaginationDto) {
    const { page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.expenseModel.find().skip(skip).limit(limit).sort({ date: -1 }),
      this.expenseModel.countDocuments(),
    ]);
    return { success: true, data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async getSummary() {
    const [payments, expenses] = await Promise.all([
      this.paymentModel.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      this.expenseModel.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
    ]);
    const revenue = payments[0]?.total || 0;
    const expenseTotal = expenses[0]?.total || 0;
    return { success: true, data: { revenue, expenses: expenseTotal, profit: revenue - expenseTotal } };
  }

  async createPayment(dto: CreatePaymentDto) {
    const data = await this.paymentModel.create({
      ...dto,
      status: PaymentStatus.COMPLETED,
      date: new Date(),
    });
    await this.activityService.log('payment', 'Payment received', `${dto.amount} RUB via ${dto.method}`);
    return { success: true, data };
  }

  async createExpense(dto: CreateExpenseDto) {
    const data = await this.expenseModel.create({ ...dto, date: new Date() });
    return { success: true, data };
  }
}
