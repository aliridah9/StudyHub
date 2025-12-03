import { IsString, IsOptional, IsMongoId, IsDateString, IsNumber, IsEnum, Min, Max } from 'class-validator';
import { BookingStatus } from '../../common/enums';

export class CreateBookingDto {
  @IsMongoId()
  tutorId: string;

  @IsDateString()
  sessionDateTime: string;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsNumber()
  @IsOptional()
  durationMinutes?: number;

  @IsMongoId()
  @IsOptional()
  subjectId?: string;
}

export class UpdateBookingDto {
  @IsDateString()
  @IsOptional()
  sessionDateTime?: string;

  @IsEnum(BookingStatus)
  @IsOptional()
  status?: BookingStatus;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsNumber()
  @IsOptional()
  durationMinutes?: number;
}

export class CancelBookingDto {
  @IsString()
  @IsOptional()
  reason?: string;
}

export class CreateRatingDto {
  @IsMongoId()
  tutorId: string;

  @IsMongoId()
  @IsOptional()
  bookingId?: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  @IsOptional()
  review?: string;
}

