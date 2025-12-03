import { IsString, IsOptional, IsNumber, IsMongoId } from 'class-validator';

export class CreateGradeDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  order?: number;
}

export class UpdateGradeDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @IsOptional()
  order?: number;
}

export class CreateSubjectDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  gradeId: string;

  @IsNumber()
  @IsOptional()
  order?: number;
}

export class UpdateSubjectDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  @IsOptional()
  gradeId?: string;

  @IsNumber()
  @IsOptional()
  order?: number;
}

export class CreateChapterDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  subjectId: string;

  @IsNumber()
  @IsOptional()
  order?: number;
}

export class UpdateChapterDto {
  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsMongoId()
  @IsOptional()
  subjectId?: string;

  @IsNumber()
  @IsOptional()
  order?: number;
}

