import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Service, ServiceDocument } from './schemas/service.schema';
import { CreateServiceDto } from '../campaigns/dto/campaign.dto';

@Injectable()
export class ServicesService {
  constructor(@InjectModel(Service.name) private serviceModel: Model<ServiceDocument>) {}

  async findAll() {
    const data = await this.serviceModel.find().sort({ name: 1 });
    return { success: true, data };
  }

  async findById(id: string) {
    const service = await this.serviceModel.findById(id);
    if (!service) throw new NotFoundException('Service not found');
    return { success: true, data: service };
  }

  async create(dto: CreateServiceDto) {
    const data = await this.serviceModel.create(dto);
    return { success: true, data };
  }

  async update(id: string, dto: Partial<CreateServiceDto>) {
    const data = await this.serviceModel.findByIdAndUpdate(id, dto, { new: true });
    if (!data) throw new NotFoundException('Service not found');
    return { success: true, data };
  }

  async remove(id: string) {
    const data = await this.serviceModel.findByIdAndDelete(id);
    if (!data) throw new NotFoundException('Service not found');
    return { success: true, message: 'Service deleted' };
  }
}
