import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Payout, PayoutDocument } from './schemas/payout.schema';
import { CreatePayoutDto, UpdatePayoutDto } from './dto';
import { PayoutType } from '../common/enums';

@Injectable()
export class PayoutsService {
  constructor(
    @InjectModel(Payout.name) private payoutModel: Model<PayoutDocument>,
  ) {}

  async create(dto: CreatePayoutDto, adminId: string): Promise<PayoutDocument> {
    const payout = new this.payoutModel({
      ...dto,
      recipientId: new Types.ObjectId(dto.recipientId),
      processedBy: new Types.ObjectId(adminId),
      date: dto.date ? new Date(dto.date) : new Date(),
    });
    return payout.save();
  }

  async findAll(filters?: {
    type?: PayoutType;
    recipientId?: string;
  }): Promise<PayoutDocument[]> {
    const query: any = {};
    
    if (filters?.type) query.type = filters.type;
    if (filters?.recipientId) query.recipientId = new Types.ObjectId(filters.recipientId);
    
    return this.payoutModel
      .find(query)
      .populate('recipientId', '-password')
      .populate('processedBy', '-password')
      .sort({ date: -1 })
      .exec();
  }

  async findById(id: string): Promise<PayoutDocument> {
    const payout = await this.payoutModel
      .findById(id)
      .populate('recipientId', '-password')
      .populate('processedBy', '-password');
    
    if (!payout) {
      throw new NotFoundException('Payout not found');
    }
    return payout;
  }

  async findByRecipient(recipientId: string): Promise<PayoutDocument[]> {
    return this.payoutModel
      .find({ recipientId: new Types.ObjectId(recipientId) })
      .populate('processedBy', '-password')
      .sort({ date: -1 })
      .exec();
  }

  async update(id: string, dto: UpdatePayoutDto): Promise<PayoutDocument> {
    const updateData: any = { ...dto };
    if (dto.date) {
      updateData.date = new Date(dto.date);
    }

    const payout = await this.payoutModel
      .findByIdAndUpdate(id, updateData, { new: true })
      .populate('recipientId', '-password')
      .populate('processedBy', '-password');
    
    if (!payout) {
      throw new NotFoundException('Payout not found');
    }
    return payout;
  }

  async remove(id: string): Promise<void> {
    const result = await this.payoutModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Payout not found');
    }
  }

  async getTotalPayoutsByRecipient(recipientId: string): Promise<number> {
    const result = await this.payoutModel.aggregate([
      { $match: { recipientId: new Types.ObjectId(recipientId) } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    return result[0]?.total || 0;
  }

  async getPayoutStats(): Promise<{
    totalContributorPayouts: number;
    totalTutorPayouts: number;
    recentPayouts: PayoutDocument[];
  }> {
    const [contributorTotal, tutorTotal, recentPayouts] = await Promise.all([
      this.payoutModel.aggregate([
        { $match: { type: PayoutType.Contributor } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      this.payoutModel.aggregate([
        { $match: { type: PayoutType.Tutor } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      this.payoutModel
        .find()
        .populate('recipientId', '-password')
        .sort({ date: -1 })
        .limit(10)
        .exec(),
    ]);

    return {
      totalContributorPayouts: contributorTotal[0]?.total || 0,
      totalTutorPayouts: tutorTotal[0]?.total || 0,
      recentPayouts,
    };
  }
}

