import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { CampaignStatus } from '@crm/shared';

export type CampaignDocument = Campaign & Document;

@Schema({ timestamps: true })
export class Campaign {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  audience: string;

  @Prop({ required: true })
  message: string;

  @Prop()
  schedule?: Date;

  @Prop({ type: String, enum: CampaignStatus, default: CampaignStatus.DRAFT })
  status: CampaignStatus;
}

export const CampaignSchema = SchemaFactory.createForClass(Campaign);
