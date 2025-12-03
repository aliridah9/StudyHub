import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Resource, ResourceDocument } from './schemas/resource.schema';
import { CreateResourceDto, UpdateResourceDto, ReportResourceDto } from './dto';
import { ResourceStatus, UserRole, SubscriptionPlan } from '../common/enums';
import { UserDocument } from '../users/schemas/user.schema';

@Injectable()
export class ResourcesService {
  constructor(
    @InjectModel(Resource.name) private resourceModel: Model<ResourceDocument>,
  ) {}

  async create(createResourceDto: CreateResourceDto, userId: string): Promise<ResourceDocument> {
    const resource = new this.resourceModel({
      ...createResourceDto,
      contributorId: new Types.ObjectId(userId),
      status: ResourceStatus.Pending,
    });
    return resource.save();
  }

  async findAll(filters?: {
    gradeId?: string;
    subjectId?: string;
    chapterId?: string;
    type?: string;
    status?: string;
    isPremium?: boolean;
  }): Promise<ResourceDocument[]> {
    const query: any = {};
    
    if (filters?.gradeId) query.gradeId = new Types.ObjectId(filters.gradeId);
    if (filters?.subjectId) query.subjectId = new Types.ObjectId(filters.subjectId);
    if (filters?.chapterId) query.chapterId = new Types.ObjectId(filters.chapterId);
    if (filters?.type) query.type = filters.type;
    if (filters?.status) query.status = filters.status;
    if (filters?.isPremium !== undefined) query.isPremium = filters.isPremium;
    
    return this.resourceModel
      .find(query)
      .populate('gradeId')
      .populate('subjectId')
      .populate('chapterId')
      .populate('contributorId', '-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findApproved(filters?: {
    gradeId?: string;
    subjectId?: string;
    chapterId?: string;
    type?: string;
  }, user?: UserDocument): Promise<ResourceDocument[]> {
    const query: any = { status: ResourceStatus.Approved };
    
    if (filters?.gradeId) query.gradeId = new Types.ObjectId(filters.gradeId);
    if (filters?.subjectId) query.subjectId = new Types.ObjectId(filters.subjectId);
    if (filters?.chapterId) query.chapterId = new Types.ObjectId(filters.chapterId);
    if (filters?.type) query.type = filters.type;
    
    // If user is not premium, filter out premium resources
    if (!user || user.subscriptionPlan !== SubscriptionPlan.Premium) {
      query.isPremium = false;
    }
    
    return this.resourceModel
      .find(query)
      .populate('gradeId')
      .populate('subjectId')
      .populate('chapterId')
      .populate('contributorId', '-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findById(id: string): Promise<ResourceDocument> {
    const resource = await this.resourceModel
      .findById(id)
      .populate('gradeId')
      .populate('subjectId')
      .populate('chapterId')
      .populate('contributorId', '-password');
    
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }
    return resource;
  }

  async findByContributor(contributorId: string): Promise<ResourceDocument[]> {
    return this.resourceModel
      .find({ contributorId: new Types.ObjectId(contributorId) })
      .populate('gradeId')
      .populate('subjectId')
      .populate('chapterId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async update(
    id: string,
    updateResourceDto: UpdateResourceDto,
    user: UserDocument,
  ): Promise<ResourceDocument> {
    const resource = await this.resourceModel.findById(id);
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }

    // Check permissions
    const isOwner = resource.contributorId.toString() === user._id.toString();
    const isAdminOrMod = [UserRole.Admin, UserRole.Moderator].includes(user.role);

    if (!isOwner && !isAdminOrMod) {
      throw new ForbiddenException('You do not have permission to update this resource');
    }

    // Contributors can only update certain fields
    if (isOwner && !isAdminOrMod) {
      const allowedFields = ['title', 'description', 'filePath', 'fileUrl'];
      const updateFields: any = {};
      for (const field of allowedFields) {
        if ((updateResourceDto as any)[field] !== undefined) {
          updateFields[field] = (updateResourceDto as any)[field];
        }
      }
      return this.resourceModel
        .findByIdAndUpdate(id, updateFields, { new: true })
        .populate('gradeId')
        .populate('subjectId')
        .populate('chapterId')
        .populate('contributorId', '-password') as Promise<ResourceDocument>;
    }

    return this.resourceModel
      .findByIdAndUpdate(id, updateResourceDto, { new: true })
      .populate('gradeId')
      .populate('subjectId')
      .populate('chapterId')
      .populate('contributorId', '-password') as Promise<ResourceDocument>;
  }

  async updateStatus(id: string, status: ResourceStatus): Promise<ResourceDocument> {
    const resource = await this.resourceModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }
    return resource;
  }

  async report(id: string, reportDto: ReportResourceDto): Promise<ResourceDocument> {
    const resource = await this.resourceModel.findByIdAndUpdate(
      id,
      { isReported: true, reportReason: reportDto.reason },
      { new: true },
    );
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }
    return resource;
  }

  async findReported(): Promise<ResourceDocument[]> {
    return this.resourceModel
      .find({ isReported: true })
      .populate('gradeId')
      .populate('subjectId')
      .populate('chapterId')
      .populate('contributorId', '-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findPending(): Promise<ResourceDocument[]> {
    return this.resourceModel
      .find({ status: ResourceStatus.Pending })
      .populate('gradeId')
      .populate('subjectId')
      .populate('chapterId')
      .populate('contributorId', '-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async incrementEngagement(id: string): Promise<void> {
    await this.resourceModel.findByIdAndUpdate(id, { $inc: { engagementCount: 1 } });
  }

  async remove(id: string, user: UserDocument): Promise<void> {
    const resource = await this.resourceModel.findById(id);
    if (!resource) {
      throw new NotFoundException('Resource not found');
    }

    const isOwner = resource.contributorId.toString() === user._id.toString();
    const isAdmin = user.role === UserRole.Admin;

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('You do not have permission to delete this resource');
    }

    await this.resourceModel.findByIdAndDelete(id);
  }
}

