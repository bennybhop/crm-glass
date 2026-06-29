import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AutomationDocument = Automation & Document;

@Schema({ timestamps: true })
export class Automation {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  trigger: string;

  @Prop({ required: true })
  action: string;

  @Prop({ default: 'email' })
  channel: string;

  @Prop({ required: true })
  message: string;

  @Prop({ default: true })
  isActive: boolean;
}

export const AutomationSchema = SchemaFactory.createForClass(Automation);
