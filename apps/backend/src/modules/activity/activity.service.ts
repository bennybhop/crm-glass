import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Activity, ActivityDocument } from './schemas/activity.schema';

@Injectable()
export class ActivityService {
  constructor(@InjectModel(Activity.name) private activityModel: Model<ActivityDocument>) {}

  async log(type: string, title: string, description: string) {
    return this.activityModel.create({ type, title, description });
  }

  async findRecent(limit = 10) {
    const data = await this.activityModel.find().sort({ createdAt: -1 }).limit(limit);
    return { success: true, data };
  }
}
