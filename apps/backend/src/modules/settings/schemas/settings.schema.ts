import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SettingsDocument = Settings & Document;

@Schema({ timestamps: true })
export class Settings {
  @Prop({ default: 'CRM System' })
  companyName: string;

  @Prop()
  companyEmail?: string;

  @Prop()
  companyPhone?: string;

  @Prop({ type: Object, default: {} })
  smtp: Record<string, string>;

  @Prop({ type: Object, default: {} })
  integrations: Record<string, string>;

  @Prop({ default: 'light' })
  theme: string;
}

export const SettingsSchema = SchemaFactory.createForClass(Settings);
