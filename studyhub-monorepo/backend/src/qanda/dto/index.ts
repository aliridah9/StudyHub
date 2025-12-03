import { IsString, IsOptional, IsMongoId, IsBoolean, IsArray } from 'class-validator';

export class CreateQuestionDto {
  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsMongoId()
  @IsOptional()
  subjectId?: string;

  @IsMongoId()
  @IsOptional()
  chapterId?: string;

  @IsBoolean()
  @IsOptional()
  isPriority?: boolean;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}

export class UpdateQuestionDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  content?: string;

  @IsBoolean()
  @IsOptional()
  isResolved?: boolean;

  @IsBoolean()
  @IsOptional()
  isReported?: boolean;

  @IsString()
  @IsOptional()
  reportReason?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}

export class CreateAnswerDto {
  @IsString()
  content: string;

  @IsMongoId()
  questionId: string;
}

export class UpdateAnswerDto {
  @IsString()
  @IsOptional()
  content?: string;

  @IsBoolean()
  @IsOptional()
  isAccepted?: boolean;

  @IsBoolean()
  @IsOptional()
  isReported?: boolean;

  @IsString()
  @IsOptional()
  reportReason?: string;
}

export class ReportDto {
  @IsString()
  reason: string;
}

