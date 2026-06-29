import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Branch, BranchDocument } from './schemas/branch.schema';
import { CreateBranchDto } from '../campaigns/dto/campaign.dto';

@Injectable()
export class BranchesService {
  constructor(@InjectModel(Branch.name) private branchModel: Model<BranchDocument>) {}

  async findAll() {
    const data = await this.branchModel.find().sort({ name: 1 });
    return { success: true, data };
  }

  async create(dto: CreateBranchDto) {
    const data = await this.branchModel.create(dto);
    return { success: true, data };
  }

  async update(id: string, dto: Partial<CreateBranchDto>) {
    const data = await this.branchModel.findByIdAndUpdate(id, dto, { new: true });
    if (!data) throw new NotFoundException('Branch not found');
    return { success: true, data };
  }

  async remove(id: string) {
    const data = await this.branchModel.findByIdAndDelete(id);
    if (!data) throw new NotFoundException('Branch not found');
    return { success: true, message: 'Branch deleted' };
  }
}
