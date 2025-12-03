import { IsString, IsOptional, IsEnum, IsMongoId, IsBoolean } from 'class-validator';
import { ResourceType, ResourceStatus } from '../../common/enums';

export class CreateResourceDto {
  @IsString()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  gradeId: string;

  @IsMongoId()
  subjectId: string;

  @IsMongoId()
  chapterId: string;

  @IsEnum(ResourceType)
  type: ResourceType;

  @IsString()
  @IsOptional()
  filePath?: string;

  @IsString()
  @IsOptional()
  fileUrl?: string;

  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;
}

export class UpdateResourceDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  @IsOptional()
  gradeId?: string;

  @IsMongoId()
  @IsOptional()
  subjectId?: string;

  @IsMongoId()
  @IsOptional()
  chapterId?: string;

  @IsEnum(ResourceType)
  @IsOptional()
  type?: ResourceType;

  @IsString()
  @IsOptional()
  filePath?: string;

  @IsString()
  @IsOptional()
  fileUrl?: string;

  @IsEnum(ResourceStatus)
  @IsOptional()
  status?: ResourceStatus;

  @IsBoolean()
  @IsOptional()
  isReported?: boolean;

  @IsString()
  @IsOptional()
  reportReason?: string;

  @IsBoolean()
  @IsOptional()
  isPremium?: boolean;
}

export class ReportResourceDto {
  @IsString()
  reason: string;
}

