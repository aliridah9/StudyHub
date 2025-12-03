import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { UserRole, SubscriptionPlan } from '../../common/enums';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true, enum: UserRole, default: UserRole.Student })
  role: UserRole;

  @Prop({ enum: SubscriptionPlan, default: SubscriptionPlan.None })
  subscriptionPlan: SubscriptionPlan;

  @Prop({ default: false })
  isVerified: boolean;

  @Prop()
  parentEmail?: string;

  @Prop()
  firstName?: string;

  @Prop()
  lastName?: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

