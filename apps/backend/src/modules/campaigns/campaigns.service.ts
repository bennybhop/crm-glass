import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Campaign, CampaignDocument } from './schemas/campaign.schema';
import { CreateCampaignDto, UpdateCampaignDto } from './dto/campaign.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';
import { ActivityService } from '../activity/activity.service';

@Injectable()
export class CampaignsService {
  constructor(
    @InjectModel(Campaign.name) private campaignModel: Model<CampaignDocument>,
    private activityService: ActivityService,
  ) {}

  async findAll(query: PaginationDto) {
    const { page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.campaignModel.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
      this.campaignModel.countDocuments(),
    ]);
    return { success: true, data, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async findById(id: string) {
    const campaign = await this.campaignModel.findById(id);
    if (!campaign) throw new NotFoundException('Campaign not found');
    return { success: true, data: campaign };
  }

  async create(dto: CreateCampaignDto) {
    const data = await this.campaignModel.create(dto);
    await this.activityService.log('campaign', 'Campaign created', dto.name);
    return { success: true, data };
  }

  async update(id: string, dto: UpdateCampaignDto) {
    const data = await this.campaignModel.findByIdAndUpdate(id, dto, { new: true });
    if (!data) throw new NotFoundException('Campaign not found');
    return { success: true, data };
  }

  async remove(id: string) {
    const data = await this.campaignModel.findByIdAndDelete(id);
    if (!data) throw new NotFoundException('Campaign not found');
    return { success: true, message: 'Campaign deleted' };
  }
}
