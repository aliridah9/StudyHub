import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { BookingStatus } from '../../common/enums';

export type BookingDocument = Booking & Document;

@Schema({ timestamps: true })
export class Booking {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  studentId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  tutorId: Types.ObjectId;

  @Prop({ required: true })
  sessionDateTime: Date;

  @Prop({ enum: BookingStatus, default: BookingStatus.Pending })
  status: BookingStatus;

  @Prop()
  cancellationTimestamp?: Date;

  @Prop()
  notes?: string;

  @Prop({ default: 60 })
  durationMinutes: number;

  @Prop({ type: Types.ObjectId, ref: 'Subject' })
  subjectId?: Types.ObjectId;
}

export const BookingSchema = SchemaFactory.createForClass(Booking);

