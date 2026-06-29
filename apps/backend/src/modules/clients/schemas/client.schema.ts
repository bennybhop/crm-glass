import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ClientStatus } from '@crm/shared';

export type ClientDocument = Client & Document;

@Schema({ timestamps: true })
export class Client {
  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  phone: string;

  @Prop()
  email?: string;

  @Prop()
  telegram?: string;

  @Prop()
  whatsapp?: string;

  @Prop()
  birthDate?: Date;

  @Prop()
  gender?: string;

  @Prop()
  source?: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop()
  notes?: string;

  @Prop({ default: 0 })
  balance: number;

  @Prop({ default: 0 })
  bonus: number;

  @Prop({ type: String, enum: ClientStatus, default: ClientStatus.NEW })
  status: ClientStatus;
}

export const ClientSchema = SchemaFactory.createForClass(Client);
