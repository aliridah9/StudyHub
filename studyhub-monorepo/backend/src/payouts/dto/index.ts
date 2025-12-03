import { IsString, IsOptional, IsMongoId, IsNumber, IsEnum, IsDateString, Min } from 'class-validator';
import { PayoutType } from '../../common/enums';

export class CreatePayoutDto {
  @IsMongoId()
  recipientId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsEnum(PayoutType)
  type: PayoutType;

  @IsDateString()
  @IsOptional()
  date?: string;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class UpdatePayoutDto {
  @IsNumber()
  @Min(0)
  @IsOptional()
  amount?: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsDateString()
  @IsOptional()
  date?: string;
}

