import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { QandaService } from './qanda.service';
import {
  CreateQuestionDto,
  UpdateQuestionDto,
  CreateAnswerDto,
  UpdateAnswerDto,
  ReportDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import { UserRole } from '../common/enums';
import { UserDocument } from '../users/schemas/user.schema';

@Controller('qanda')
export class QandaController {
  constructor(private readonly qandaService: QandaService) {}

  // Questions
  @Get('questions')
  findAllQuestions(
    @Query('subjectId') subjectId?: string,
    @Query('chapterId') chapterId?: string,
    @Query('isPriority') isPriority?: string,
    @Query('isResolved') isResolved?: string,
  ) {
    return this.qandaService.findAllQuestions({
      subjectId,
      chapterId,
      isPriority: isPriority === 'true' ? true : undefined,
      isResolved: isResolved === 'true' ? true : isResolved === 'false' ? false : undefined,
    });
  }

  @Get('questions/reported')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin, UserRole.Moderator)
  findReportedQuestions() {
    return this.qandaService.findReportedQuestions();
  }

  @Get('questions/:id')
  findQuestionById(@Param('id') id: string) {
    return this.qandaService.findQuestionById(id);
  }

  @Get('questions/:id/answers')
  findAnswersByQuestion(@Param('id') id: string) {
    return this.qandaService.findAnswersByQuestion(id);
  }

  @Post('questions')
  @UseGuards(JwtAuthGuard)
  createQuestion(@Body() dto: CreateQuestionDto, @CurrentUser() user: UserDocument) {
    return this.qandaService.createQuestion(dto, user);
  }

  @Patch('questions/:id')
  @UseGuards(JwtAuthGuard)
  updateQuestion(
    @Param('id') id: string,
    @Body() dto: UpdateQuestionDto,
    @CurrentUser() user: UserDocument,
  ) {
    return this.qandaService.updateQuestion(id, dto, user);
  }

  @Post('questions/:id/upvote')
  @UseGuards(JwtAuthGuard)
  upvoteQuestion(@Param('id') id: string, @CurrentUser() user: UserDocument) {
    return this.qandaService.upvoteQuestion(id, user);
  }

  @Post('questions/:id/report')
  @UseGuards(JwtAuthGuard)
  reportQuestion(@Param('id') id: string, @Body() dto: ReportDto) {
    return this.qandaService.reportQuestion(id, dto);
  }

  @Delete('questions/:id')
  @UseGuards(JwtAuthGuard)
  deleteQuestion(@Param('id') id: string, @CurrentUser() user: UserDocument) {
    return this.qandaService.deleteQuestion(id, user);
  }

  // Answers
  @Get('answers/reported')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin, UserRole.Moderator)
  findReportedAnswers() {
    return this.qandaService.findReportedAnswers();
  }

  @Post('answers')
  @UseGuards(JwtAuthGuard)
  createAnswer(@Body() dto: CreateAnswerDto, @CurrentUser() user: UserDocument) {
    return this.qandaService.createAnswer(dto, user);
  }

  @Patch('answers/:id')
  @UseGuards(JwtAuthGuard)
  updateAnswer(
    @Param('id') id: string,
    @Body() dto: UpdateAnswerDto,
    @CurrentUser() user: UserDocument,
  ) {
    return this.qandaService.updateAnswer(id, dto, user);
  }

  @Post('answers/:id/upvote')
  @UseGuards(JwtAuthGuard)
  upvoteAnswer(@Param('id') id: string, @CurrentUser() user: UserDocument) {
    return this.qandaService.upvoteAnswer(id, user);
  }

  @Post('answers/:id/report')
  @UseGuards(JwtAuthGuard)
  reportAnswer(@Param('id') id: string, @Body() dto: ReportDto) {
    return this.qandaService.reportAnswer(id, dto);
  }

  @Delete('answers/:id')
  @UseGuards(JwtAuthGuard)
  deleteAnswer(@Param('id') id: string, @CurrentUser() user: UserDocument) {
    return this.qandaService.deleteAnswer(id, user);
  }
}

