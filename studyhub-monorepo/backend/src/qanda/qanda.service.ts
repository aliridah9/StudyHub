import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Question, QuestionDocument } from './schemas/question.schema';
import { Answer, AnswerDocument } from './schemas/answer.schema';
import {
  CreateQuestionDto,
  UpdateQuestionDto,
  CreateAnswerDto,
  UpdateAnswerDto,
  ReportDto,
} from './dto';
import { UserDocument } from '../users/schemas/user.schema';
import { UserRole, SubscriptionPlan } from '../common/enums';

@Injectable()
export class QandaService {
  constructor(
    @InjectModel(Question.name) private questionModel: Model<QuestionDocument>,
    @InjectModel(Answer.name) private answerModel: Model<AnswerDocument>,
  ) {}

  // Questions
  async createQuestion(dto: CreateQuestionDto, user: UserDocument): Promise<QuestionDocument> {
    // Priority questions only for premium users
    if (dto.isPriority && user.subscriptionPlan !== SubscriptionPlan.Premium) {
      throw new ForbiddenException('Priority questions are only available for Premium users');
    }

    const question = new this.questionModel({
      ...dto,
      authorId: user._id,
    });
    return question.save();
  }

  async findAllQuestions(filters?: {
    subjectId?: string;
    chapterId?: string;
    isPriority?: boolean;
    isResolved?: boolean;
  }): Promise<QuestionDocument[]> {
    const query: any = {};
    
    if (filters?.subjectId) query.subjectId = new Types.ObjectId(filters.subjectId);
    if (filters?.chapterId) query.chapterId = new Types.ObjectId(filters.chapterId);
    if (filters?.isPriority !== undefined) query.isPriority = filters.isPriority;
    if (filters?.isResolved !== undefined) query.isResolved = filters.isResolved;
    
    return this.questionModel
      .find(query)
      .populate('authorId', '-password')
      .populate('subjectId')
      .populate('chapterId')
      .sort({ isPriority: -1, createdAt: -1 })
      .exec();
  }

  async findQuestionById(id: string): Promise<QuestionDocument> {
    const question = await this.questionModel
      .findById(id)
      .populate('authorId', '-password')
      .populate('subjectId')
      .populate('chapterId');
    
    if (!question) {
      throw new NotFoundException('Question not found');
    }
    return question;
  }

  async updateQuestion(id: string, dto: UpdateQuestionDto, user: UserDocument): Promise<QuestionDocument> {
    const question = await this.questionModel.findById(id);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const isOwner = question.authorId.toString() === user._id.toString();
    const isAdminOrMod = [UserRole.Admin, UserRole.Moderator].includes(user.role);

    if (!isOwner && !isAdminOrMod) {
      throw new ForbiddenException('You do not have permission to update this question');
    }

    return this.questionModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('authorId', '-password') as Promise<QuestionDocument>;
  }

  async upvoteQuestion(id: string, user: UserDocument): Promise<QuestionDocument> {
    const question = await this.questionModel.findById(id);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const hasUpvoted = question.upvotedBy.some(
      (userId) => userId.toString() === user._id.toString()
    );

    if (hasUpvoted) {
      // Remove upvote
      await this.questionModel.findByIdAndUpdate(id, {
        $inc: { upvotes: -1 },
        $pull: { upvotedBy: user._id },
      });
    } else {
      // Add upvote
      await this.questionModel.findByIdAndUpdate(id, {
        $inc: { upvotes: 1 },
        $push: { upvotedBy: user._id },
      });
    }

    return this.findQuestionById(id);
  }

  async reportQuestion(id: string, dto: ReportDto): Promise<QuestionDocument> {
    const question = await this.questionModel.findByIdAndUpdate(
      id,
      { isReported: true, reportReason: dto.reason },
      { new: true },
    );
    if (!question) {
      throw new NotFoundException('Question not found');
    }
    return question;
  }

  async findReportedQuestions(): Promise<QuestionDocument[]> {
    return this.questionModel
      .find({ isReported: true })
      .populate('authorId', '-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async deleteQuestion(id: string, user: UserDocument): Promise<void> {
    const question = await this.questionModel.findById(id);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const isOwner = question.authorId.toString() === user._id.toString();
    const isAdmin = user.role === UserRole.Admin;

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('You do not have permission to delete this question');
    }

    // Delete all answers for this question
    await this.answerModel.deleteMany({ questionId: id });
    await this.questionModel.findByIdAndDelete(id);
  }

  // Answers
  async createAnswer(dto: CreateAnswerDto, user: UserDocument): Promise<AnswerDocument> {
    const question = await this.questionModel.findById(dto.questionId);
    if (!question) {
      throw new NotFoundException('Question not found');
    }

    const answer = new this.answerModel({
      ...dto,
      questionId: new Types.ObjectId(dto.questionId),
      authorId: user._id,
    });
    return answer.save();
  }

  async findAnswersByQuestion(questionId: string): Promise<AnswerDocument[]> {
    return this.answerModel
      .find({ questionId: new Types.ObjectId(questionId) })
      .populate('authorId', '-password')
      .sort({ isAccepted: -1, upvotes: -1, createdAt: -1 })
      .exec();
  }

  async updateAnswer(id: string, dto: UpdateAnswerDto, user: UserDocument): Promise<AnswerDocument> {
    const answer = await this.answerModel.findById(id);
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    const isOwner = answer.authorId.toString() === user._id.toString();
    const isAdminOrMod = [UserRole.Admin, UserRole.Moderator].includes(user.role);

    // For accepting answers, check if user is the question author
    if (dto.isAccepted !== undefined) {
      const question = await this.questionModel.findById(answer.questionId);
      if (!question) {
        throw new NotFoundException('Question not found');
      }
      const isQuestionAuthor = question.authorId.toString() === user._id.toString();
      if (!isQuestionAuthor && !isAdminOrMod) {
        throw new ForbiddenException('Only the question author can accept answers');
      }
    }

    if (!isOwner && !isAdminOrMod && dto.isAccepted === undefined) {
      throw new ForbiddenException('You do not have permission to update this answer');
    }

    return this.answerModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('authorId', '-password') as Promise<AnswerDocument>;
  }

  async upvoteAnswer(id: string, user: UserDocument): Promise<AnswerDocument> {
    const answer = await this.answerModel.findById(id);
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    const hasUpvoted = answer.upvotedBy.some(
      (userId) => userId.toString() === user._id.toString()
    );

    if (hasUpvoted) {
      await this.answerModel.findByIdAndUpdate(id, {
        $inc: { upvotes: -1 },
        $pull: { upvotedBy: user._id },
      });
    } else {
      await this.answerModel.findByIdAndUpdate(id, {
        $inc: { upvotes: 1 },
        $push: { upvotedBy: user._id },
      });
    }

    return this.answerModel
      .findById(id)
      .populate('authorId', '-password') as Promise<AnswerDocument>;
  }

  async reportAnswer(id: string, dto: ReportDto): Promise<AnswerDocument> {
    const answer = await this.answerModel.findByIdAndUpdate(
      id,
      { isReported: true, reportReason: dto.reason },
      { new: true },
    );
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }
    return answer;
  }

  async findReportedAnswers(): Promise<AnswerDocument[]> {
    return this.answerModel
      .find({ isReported: true })
      .populate('authorId', '-password')
      .populate('questionId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async deleteAnswer(id: string, user: UserDocument): Promise<void> {
    const answer = await this.answerModel.findById(id);
    if (!answer) {
      throw new NotFoundException('Answer not found');
    }

    const isOwner = answer.authorId.toString() === user._id.toString();
    const isAdmin = user.role === UserRole.Admin;

    if (!isOwner && !isAdmin) {
      throw new ForbiddenException('You do not have permission to delete this answer');
    }

    await this.answerModel.findByIdAndDelete(id);
  }
}

