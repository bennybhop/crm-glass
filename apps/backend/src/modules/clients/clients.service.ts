import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Client, ClientDocument } from './schemas/client.schema';
import { CreateClientDto, UpdateClientDto } from './dto/client.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ClientStatus } from '@crm/shared';
import { ActivityService } from '../activity/activity.service';

@Injectable()
export class ClientsService {
  constructor(
    @InjectModel(Client.name) private clientModel: Model<ClientDocument>,
    private activityService: ActivityService,
  ) {}

  async findAll(query: PaginationDto & { status?: ClientStatus }) {
    const { page = 1, limit = 20, search, status } = query;
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};

    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    if (status) filter.status = status;

    const [data, total] = await Promise.all([
      this.clientModel.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
      this.clientModel.countDocuments(filter),
    ]);

    return {
      success: true,
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }

  async exportAll() {
    const data = await this.clientModel.find().sort({ createdAt: -1 });
    return { success: true, data };
  }

  async importClients(clients: CreateClientDto[]) {
    const created = await this.clientModel.insertMany(clients, { ordered: false }).catch(() => []);
    await this.activityService.log('client', 'Clients imported', `${Array.isArray(created) ? created.length : 0} clients imported`);
    return { success: true, data: { imported: Array.isArray(created) ? created.length : 0 } };
  }

  async findById(id: string) {
    const client = await this.clientModel.findById(id);
    if (!client) throw new NotFoundException('Client not found');
    return { success: true, data: client };
  }

  async create(dto: CreateClientDto) {
    const client = await this.clientModel.create(dto);
    await this.activityService.log('client', 'New client', `${dto.fullName} added to CRM`);
    return { success: true, data: client };
  }

  async update(id: string, dto: UpdateClientDto) {
    const client = await this.clientModel.findByIdAndUpdate(id, dto, { new: true });
    if (!client) throw new NotFoundException('Client not found');
    return { success: true, data: client };
  }

  async remove(id: string) {
    const client = await this.clientModel.findByIdAndDelete(id);
    if (!client) throw new NotFoundException('Client not found');
    return { success: true, message: 'Client deleted' };
  }
}
