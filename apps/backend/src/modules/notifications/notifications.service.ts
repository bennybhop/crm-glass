import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationDocument } from './schemas/notification.schema';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class NotificationsService {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
  ) {}

  async findAll(query: PaginationDto) {
    const { page = 1, limit = 20 } = query;
    const skip = (page - 1) * limit;
    const [data, total, unreadCount] = await Promise.all([
      this.notificationModel.find().skip(skip).limit(limit).sort({ createdAt: -1 }),
      this.notificationModel.countDocuments(),
      this.notificationModel.countDocuments({ isRead: false }),
    ]);
    return { success: true, data, meta: { page, limit, total, totalPages: Math.ceil(total / limit), unreadCount } };
  }

  async markRead(id: string) {
    const data = await this.notificationModel.findByIdAndUpdate(id, { isRead: true }, { new: true });
    if (!data) throw new NotFoundException('Notification not found');
    return { success: true, data };
  }

  async markAllRead() {
    await this.notificationModel.updateMany({ isRead: false }, { isRead: true });
    return { success: true, message: 'All notifications marked as read' };
  }
}
