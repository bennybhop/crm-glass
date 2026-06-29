import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Appointment, AppointmentDocument } from './schemas/appointment.schema';
import { CreateAppointmentDto, UpdateAppointmentDto } from './dto/appointment.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { AppointmentStatus } from '@crm/shared';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectModel(Appointment.name) private appointmentModel: Model<AppointmentDocument>,
  ) {}

  async findAll(query: PaginationDto & { status?: AppointmentStatus; date?: string }) {
    const { page = 1, limit = 20, status, date } = query;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (status) filter.status = status;
    if (date) {
      const start = new Date(date);
      const end = new Date(date);
      end.setDate(end.getDate() + 1);
      filter.date = { $gte: start, $lt: end };
    }

    const [data, total] = await Promise.all([
      this.appointmentModel
        .find(filter)
        .populate('clientId', 'fullName phone email')
        .populate('employeeId', 'name')
        .populate('serviceId', 'name duration price color')
        .skip(skip)
        .limit(limit)
        .sort({ date: -1 }),
      this.appointmentModel.countDocuments(filter),
    ]);

    return {
      success: true,
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async findById(id: string) {
    const appointment = await this.appointmentModel
      .findById(id)
      .populate('clientId')
      .populate('employeeId')
      .populate('serviceId');
    if (!appointment) throw new NotFoundException('Appointment not found');
    return { success: true, data: appointment };
  }

  async create(dto: CreateAppointmentDto) {
    const appointment = await this.appointmentModel.create(dto);
    return { success: true, data: appointment };
  }

  async update(id: string, dto: UpdateAppointmentDto) {
    const appointment = await this.appointmentModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('clientId')
      .populate('employeeId')
      .populate('serviceId');
    if (!appointment) throw new NotFoundException('Appointment not found');
    return { success: true, data: appointment };
  }

  async remove(id: string) {
    const appointment = await this.appointmentModel.findByIdAndDelete(id);
    if (!appointment) throw new NotFoundException('Appointment not found');
    return { success: true, message: 'Appointment deleted' };
  }
}
