import { Module, OnModuleInit } from '@nestjs/common';
import { InjectModel, MongooseModule } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument, UserSchema } from '../modules/users/schemas/user.schema';
import { Client, ClientDocument, ClientSchema } from '../modules/clients/schemas/client.schema';
import { Branch, BranchDocument, BranchSchema } from '../modules/branches/schemas/branch.schema';
import { Service, ServiceDocument, ServiceSchema } from '../modules/services/schemas/service.schema';
import { Employee, EmployeeDocument, EmployeeSchema } from '../modules/employees/schemas/employee.schema';
import { Appointment, AppointmentDocument, AppointmentSchema } from '../modules/appointments/schemas/appointment.schema';
import { Payment, PaymentDocument, PaymentSchema } from '../modules/finance/schemas/payment.schema';
import { Expense, ExpenseDocument, ExpenseSchema } from '../modules/finance/schemas/expense.schema';
import { Campaign, CampaignDocument, CampaignSchema } from '../modules/campaigns/schemas/campaign.schema';
import { Notification, NotificationDocument, NotificationSchema } from '../modules/notifications/schemas/notification.schema';
import { Automation, AutomationDocument, AutomationSchema } from '../modules/automation/schemas/automation.schema';
import { Activity, ActivityDocument, ActivitySchema } from '../modules/activity/schemas/activity.schema';
import { Settings, SettingsDocument, SettingsSchema } from '../modules/settings/schemas/settings.schema';
import {
  UserRole,
  ClientStatus,
  AppointmentStatus,
  PaymentStatus,
  CampaignStatus,
} from '@crm/shared';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Client.name, schema: ClientSchema },
      { name: Branch.name, schema: BranchSchema },
      { name: Service.name, schema: ServiceSchema },
      { name: Employee.name, schema: EmployeeSchema },
      { name: Appointment.name, schema: AppointmentSchema },
      { name: Payment.name, schema: PaymentSchema },
      { name: Expense.name, schema: ExpenseSchema },
      { name: Campaign.name, schema: CampaignSchema },
      { name: Notification.name, schema: NotificationSchema },
      { name: Automation.name, schema: AutomationSchema },
      { name: Activity.name, schema: ActivitySchema },
      { name: Settings.name, schema: SettingsSchema },
    ]),
  ],
})
export class DatabaseModule implements OnModuleInit {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Client.name) private clientModel: Model<ClientDocument>,
    @InjectModel(Branch.name) private branchModel: Model<BranchDocument>,
    @InjectModel(Service.name) private serviceModel: Model<ServiceDocument>,
    @InjectModel(Employee.name) private employeeModel: Model<EmployeeDocument>,
    @InjectModel(Appointment.name) private appointmentModel: Model<AppointmentDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(Expense.name) private expenseModel: Model<ExpenseDocument>,
    @InjectModel(Campaign.name) private campaignModel: Model<CampaignDocument>,
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
    @InjectModel(Automation.name) private automationModel: Model<AutomationDocument>,
    @InjectModel(Activity.name) private activityModel: Model<ActivityDocument>,
    @InjectModel(Settings.name) private settingsModel: Model<SettingsDocument>,
  ) {}

  async onModuleInit() {
    await this.seedAdmin();
    const clientCount = await this.clientModel.countDocuments();
    if (clientCount === 0) {
      await this.seedDemoData();
      console.log('✅ Demo data seeded');
    }
  }

  private async seedAdmin() {
    const exists = await this.userModel.findOne({ email: 'admin@crm.local' });
    if (!exists) {
      await this.userModel.create({
        firstName: 'Super',
        lastName: 'Admin',
        email: 'admin@crm.local',
        password: await bcrypt.hash('admin123', 10),
        role: UserRole.SUPER_ADMIN,
        isActive: true,
      });
      console.log('✅ Default admin: admin@crm.local / admin123');
    }
  }

  private async seedDemoData() {
    const branch = await this.branchModel.create({
      name: 'Main Office',
      address: '123 Business Ave, Moscow',
      phone: '+7 (495) 123-45-67',
    });

    const services = await this.serviceModel.insertMany([
      { name: 'Consultation', duration: 30, price: 3000, color: '#6366f1' },
      { name: 'Haircut', duration: 60, price: 4500, color: '#8b5cf6' },
      { name: 'Massage', duration: 90, price: 6000, color: '#a855f7' },
      { name: 'Manicure', duration: 45, price: 2500, color: '#d946ef' },
    ]);

    const employees = await this.employeeModel.insertMany([
      { name: 'Anna Petrova', phone: '+7 (999) 111-11-11', email: 'anna@crm.local', services: [services[0]._id, services[1]._id], branch: branch._id },
      { name: 'Ivan Sokolov', phone: '+7 (999) 222-22-22', email: 'ivan@crm.local', services: [services[2]._id], branch: branch._id },
      { name: 'Maria Volkova', phone: '+7 (999) 333-33-33', email: 'maria@crm.local', services: [services[3]._id, services[1]._id], branch: branch._id },
    ]);

    const clients = await this.clientModel.insertMany([
      { fullName: 'Alexey Smirnov', phone: '+7 (900) 111-11-11', email: 'alexey@mail.ru', source: 'Website', status: ClientStatus.ACTIVE, tags: ['vip'], balance: 5000, bonus: 200 },
      { fullName: 'Elena Kuznetsova', phone: '+7 (900) 222-22-22', email: 'elena@mail.ru', source: 'Referral', status: ClientStatus.VIP, tags: ['premium'], balance: 12000, bonus: 500 },
      { fullName: 'Dmitry Orlov', phone: '+7 (900) 333-33-33', email: 'dmitry@mail.ru', source: 'Social', status: ClientStatus.NEW, tags: [], balance: 0, bonus: 0 },
      { fullName: 'Olga Novikova', phone: '+7 (900) 444-44-44', email: 'olga@mail.ru', source: 'Direct', status: ClientStatus.ACTIVE, tags: ['regular'], balance: 3000, bonus: 100 },
      { fullName: 'Sergey Fedorov', phone: '+7 (900) 555-55-55', source: 'Website', status: ClientStatus.INACTIVE, tags: [], balance: 0, bonus: 0 },
    ]);

    const today = new Date();
    const appointments = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() + i - 3);
      appointments.push({
        clientId: clients[i % clients.length]._id,
        employeeId: employees[i % employees.length]._id,
        serviceId: services[i % services.length]._id,
        date,
        time: `${10 + i}:00`,
        status: [AppointmentStatus.NEW, AppointmentStatus.CONFIRMED, AppointmentStatus.COMPLETED][i % 3],
        price: services[i % services.length].price,
      });
    }
    await this.appointmentModel.insertMany(appointments);

    await this.paymentModel.insertMany([
      { amount: 4500, method: 'Card', status: PaymentStatus.COMPLETED, date: new Date(), clientId: clients[0]._id },
      { amount: 6000, method: 'Cash', status: PaymentStatus.COMPLETED, date: new Date(), clientId: clients[1]._id },
      { amount: 3000, method: 'Card', status: PaymentStatus.COMPLETED, date: new Date(), clientId: clients[3]._id },
    ]);

    await this.expenseModel.insertMany([
      { title: 'Office rent', amount: 50000, category: 'Rent', date: new Date() },
      { title: 'Supplies', amount: 5000, category: 'Materials', date: new Date() },
    ]);

    await this.campaignModel.insertMany([
      { name: 'Welcome Email', audience: 'New clients', message: 'Welcome to our service!', status: CampaignStatus.COMPLETED },
      { name: 'Summer Promo', audience: 'VIP', message: '20% off all services', status: CampaignStatus.SCHEDULED, schedule: new Date(Date.now() + 86400000 * 7) },
    ]);

    await this.notificationModel.insertMany([
      { title: 'New client', message: 'Alexey Smirnov registered', isRead: false, type: 'in-app' },
      { title: 'Appointment confirmed', message: 'Elena Kuznetsova — Haircut tomorrow', isRead: false, type: 'in-app' },
      { title: 'Payment received', message: '6000 RUB from Maria Volkova', isRead: true, type: 'in-app' },
    ]);

    await this.automationModel.insertMany([
      { name: 'Welcome message', trigger: 'after_registration', action: 'send_message', channel: 'email', message: 'Welcome! Thank you for registering.', isActive: true },
      { name: 'Appointment reminder', trigger: 'day_before_appointment', action: 'send_reminder', channel: 'sms', message: 'Reminder: you have an appointment tomorrow.', isActive: true },
      { name: 'Birthday greeting', trigger: 'on_birthday', action: 'send_greeting', channel: 'email', message: 'Happy Birthday! Here is a special gift for you.', isActive: true },
      { name: 'Follow-up offer', trigger: 'month_after_visit', action: 'send_offer', channel: 'email', message: 'We miss you! Come back with 15% discount.', isActive: false },
    ]);

    await this.activityModel.insertMany([
      { type: 'client', title: 'New registration', description: 'Alexey Smirnov registered online' },
      { type: 'appointment', title: 'Appointment confirmed', description: 'Elena Kuznetsova — Haircut' },
      { type: 'payment', title: 'Payment received', description: '6000 RUB via Card' },
      { type: 'client', title: 'New client', description: 'Dmitry Orlov added to CRM' },
    ]);

    await this.settingsModel.create({
      companyName: 'CRM Pro',
      companyEmail: 'info@crmpro.local',
      companyPhone: '+7 (495) 123-45-67',
      theme: 'light',
    });
  }
}
