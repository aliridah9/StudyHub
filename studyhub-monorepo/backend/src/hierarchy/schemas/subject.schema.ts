import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { Grade } from './grade.schema';

export type SubjectDocument = Subject & Document;

@Schema({ timestamps: true })
export class Subject {
  @Prop({ required: true })
  name: string;

  @Prop()
  description?: string;

  @Prop({ type: Types.ObjectId, ref: 'Grade', required: true })
  gradeId: Types.ObjectId;

  @Prop({ default: 0 })
  order: number;
}

export const SubjectSchema = SchemaFactory.createForClass(Subject);

