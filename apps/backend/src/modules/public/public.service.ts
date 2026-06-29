import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Client, ClientDocument } from '../clients/schemas/client.schema';
import { Appointment, AppointmentDocument } from '../appointments/schemas/appointment.schema';
import { Service, ServiceDocument } from '../services/schemas/service.schema';
import { Employee, EmployeeDocument } from '../employees/schemas/employee.schema';
import { ActivityService } from '../activity/activity.service';
import { PublicRegisterDto, PublicBookingDto } from './dto/public.dto';
import { ClientStatus, AppointmentStatus } from '@crm/shared';

@Injectable()
export class PublicService {
  constructor(
    @InjectModel(Client.name) private clientModel: Model<ClientDocument>,
    @InjectModel(Appointment.name) private appointmentModel: Model<AppointmentDocument>,
    @InjectModel(Service.name) private serviceModel: Model<ServiceDocument>,
    @InjectModel(Employee.name) private employeeModel: Model<EmployeeDocument>,
    private activityService: ActivityService,
  ) {}

  async getServices() {
    const data = await this.serviceModel.find().sort({ name: 1 });
    return { success: true, data };
  }

  async getEmployees(serviceId?: string) {
    const filter = serviceId ? { services: serviceId } : {};
    const data = await this.employeeModel.find(filter).populate('branch').sort({ name: 1 });
    return { success: true, data };
  }

  async register(dto: PublicRegisterDto) {
    const existing = await this.clientModel.findOne({ phone: dto.phone });
    if (existing) {
      return { success: true, data: existing, message: 'Client already registered' };
    }

    const client = await this.clientModel.create({
      ...dto,
      source: dto.source || 'Website',
      status: ClientStatus.NEW,
      tags: ['online'],
    });

    await this.activityService.log('client', 'New registration', `${dto.fullName} registered online`);

    return { success: true, data: client };
  }

  async book(dto: PublicBookingDto) {
    const service = await this.serviceModel.findById(dto.serviceId);
    if (!service) throw new NotFoundException('Service not found');

    let client = await this.clientModel.findOne({ phone: dto.phone });
    if (!client) {
      client = await this.clientModel.create({
        fullName: dto.fullName,
        phone: dto.phone,
        email: dto.email,
        source: 'Online Booking',
        status: ClientStatus.NEW,
        tags: ['online'],
      });
    }

    const appointment = await this.appointmentModel.create({
      clientId: client._id,
      employeeId: dto.employeeId,
      serviceId: dto.serviceId,
      date: new Date(dto.date),
      time: dto.time,
      status: AppointmentStatus.NEW,
      price: service.price,
    });

    await this.activityService.log(
      'appointment',
      'Online booking',
      `${client.fullName} booked ${service.name} on ${dto.date} at ${dto.time}`,
    );

    return { success: true, data: appointment };
  }
}
