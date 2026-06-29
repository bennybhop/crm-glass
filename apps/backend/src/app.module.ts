import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ActivityModule } from './modules/activity/activity.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { RolesModule } from './modules/roles/roles.module';
import { ClientsModule } from './modules/clients/clients.module';
import { AppointmentsModule } from './modules/appointments/appointments.module';
import { FinanceModule } from './modules/finance/finance.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { SettingsModule } from './modules/settings/settings.module';
import { ServicesModule } from './modules/services/services.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { BranchesModule } from './modules/branches/branches.module';
import { AutomationModule } from './modules/automation/automation.module';
import { PublicModule } from './modules/public/public.module';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGO_URI || 'mongodb://localhost:27017/crm'),
    ActivityModule,
    DatabaseModule,
    AuthModule,
    UsersModule,
    RolesModule,
    ClientsModule,
    AppointmentsModule,
    FinanceModule,
    AnalyticsModule,
    NotificationsModule,
    CampaignsModule,
    SettingsModule,
    ServicesModule,
    EmployeesModule,
    BranchesModule,
    AutomationModule,
    PublicModule,
  ],
})
export class AppModule {}
