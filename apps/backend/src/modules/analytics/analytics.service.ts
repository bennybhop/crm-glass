import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Client, ClientDocument } from '../clients/schemas/client.schema';
import { Appointment, AppointmentDocument } from '../appointments/schemas/appointment.schema';
import { Payment, PaymentDocument } from '../finance/schemas/payment.schema';
import { Expense, ExpenseDocument } from '../finance/schemas/expense.schema';
import { User, UserDocument } from '../users/schemas/user.schema';
import { AppointmentStatus, ClientStatus } from '@crm/shared';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(Client.name) private clientModel: Model<ClientDocument>,
    @InjectModel(Appointment.name) private appointmentModel: Model<AppointmentDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async getDashboardStats() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const [newClients, appointments, cancellations, revenueResult, activeUsers, expenseResult] =
      await Promise.all([
        this.clientModel.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
        this.appointmentModel.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
        this.appointmentModel.countDocuments({
          status: AppointmentStatus.CANCELLED,
          createdAt: { $gte: thirtyDaysAgo },
        }),
        this.paymentModel.aggregate([
          { $match: { createdAt: { $gte: thirtyDaysAgo } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
        this.userModel.countDocuments({ isActive: true }),
        this.expenseModel.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      ]);

    const revenue = revenueResult[0]?.total || 0;
    const expenses = expenseResult[0]?.total || 0;

    return {
      success: true,
      data: {
        newClients,
        appointments,
        cancellations,
        profit: revenue - expenses,
        revenue,
        activeUsers,
      },
    };
  }

  async getCharts() {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const appointments = await this.appointmentModel.find({ createdAt: { $gte: weekAgo } });
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const chartMap: Record<string, { appointments: number; revenue: number }> = {};

    dayNames.forEach((d) => { chartMap[d] = { appointments: 0, revenue: 0 }; });

    appointments.forEach((apt) => {
      const day = dayNames[new Date(apt.date).getDay()];
      chartMap[day].appointments += 1;
      chartMap[day].revenue += apt.price || 0;
    });

    const chartData = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name) => ({
      name,
      appointments: chartMap[name]?.appointments || 0,
      revenue: chartMap[name]?.revenue || 0,
    }));

    const sources = await this.clientModel.aggregate([
      { $group: { _id: '$source', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]);

    const sourceData = sources.length > 0
      ? sources.map((s) => ({ name: s._id || 'Other', value: s.count }))
      : [
          { name: 'Website', value: 35 },
          { name: 'Referral', value: 25 },
          { name: 'Social', value: 20 },
          { name: 'Direct', value: 20 },
        ];

    return { success: true, data: { chartData, sourceData } };
  }

  async getAnalytics() {
    const [totalClients, activeClients, avgCheck, appointmentsByStatus] = await Promise.all([
      this.clientModel.countDocuments(),
      this.clientModel.countDocuments({ status: ClientStatus.ACTIVE }),
      this.paymentModel.aggregate([{ $group: { _id: null, avg: { $avg: '$amount' } } }]),
      this.appointmentModel.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    return {
      success: true,
      data: {
        totalClients,
        activeClients,
        conversionRate: totalClients > 0 ? (activeClients / totalClients) * 100 : 0,
        averageCheck: avgCheck[0]?.avg || 0,
        appointmentsByStatus,
      },
    };
  }
}
