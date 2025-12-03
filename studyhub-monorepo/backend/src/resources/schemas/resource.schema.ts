import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { ResourceType, ResourceStatus } from '../../common/enums';

export type ResourceDocument = Resource & Document;

@Schema({ timestamps: true })
export class Resource {
  @Prop({ required: true })
  title: string;

  @Prop()
  description?: string;

  @Prop({ type: Types.ObjectId, ref: 'Grade', required: true })
  gradeId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Subject', required: true })
  subjectId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Chapter', required: true })
  chapterId: Types.ObjectId;

  @Prop({ required: true, enum: ResourceType })
  type: ResourceType;

  @Prop()
  filePath?: string;

  @Prop()
  fileUrl?: string;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  contributorId: Types.ObjectId;

  @Prop({ enum: ResourceStatus, default: ResourceStatus.Pending })
  status: ResourceStatus;

  @Prop({ default: 0 })
  engagementCount: number;

  @Prop({ default: false })
  isReported: boolean;

  @Prop()
  reportReason?: string;

  @Prop({ default: false })
  isPremium: boolean;
}

export const ResourceSchema = SchemaFactory.createForClass(Resource);

