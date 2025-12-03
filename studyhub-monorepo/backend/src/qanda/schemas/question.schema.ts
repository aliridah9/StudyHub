import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type QuestionDocument = Question & Document;

@Schema({ timestamps: true })
export class Question {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  content: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  authorId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Subject' })
  subjectId?: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Chapter' })
  chapterId?: Types.ObjectId;

  @Prop({ default: 0 })
  upvotes: number;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  upvotedBy: Types.ObjectId[];

  @Prop({ default: false })
  isReported: boolean;

  @Prop()
  reportReason?: string;

  @Prop({ default: false })
  isResolved: boolean;

  @Prop({ default: false })
  isPriority: boolean;

  @Prop({ type: [String], default: [] })
  tags: string[];
}

export const QuestionSchema = SchemaFactory.createForClass(Question);

