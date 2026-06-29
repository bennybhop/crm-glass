import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Automation, AutomationDocument } from './schemas/automation.schema';
import { CreateAutomationDto, UpdateAutomationDto } from './dto/automation.dto';

@Injectable()
export class AutomationService {
  constructor(@InjectModel(Automation.name) private automationModel: Model<AutomationDocument>) {}

  async findAll() {
    const data = await this.automationModel.find().sort({ createdAt: -1 });
    return { success: true, data };
  }

  async create(dto: CreateAutomationDto) {
    const data = await this.automationModel.create(dto);
    return { success: true, data };
  }

  async update(id: string, dto: UpdateAutomationDto) {
    const data = await this.automationModel.findByIdAndUpdate(id, dto, { new: true });
    if (!data) throw new NotFoundException('Automation not found');
    return { success: true, data };
  }

  async remove(id: string) {
    const data = await this.automationModel.findByIdAndDelete(id);
    if (!data) throw new NotFoundException('Automation not found');
    return { success: true, message: 'Automation deleted' };
  }
}
