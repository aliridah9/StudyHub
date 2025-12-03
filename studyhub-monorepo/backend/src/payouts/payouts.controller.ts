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
import { PayoutsService } from './payouts.service';
import { CreatePayoutDto, UpdatePayoutDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import { UserRole, PayoutType } from '../common/enums';
import { UserDocument } from '../users/schemas/user.schema';

@Controller('payouts')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.Admin)
export class PayoutsController {
  constructor(private readonly payoutsService: PayoutsService) {}

  @Post()
  create(@Body() dto: CreatePayoutDto, @CurrentUser() user: UserDocument) {
    return this.payoutsService.create(dto, user._id.toString());
  }

  @Get()
  findAll(
    @Query('type') type?: PayoutType,
    @Query('recipientId') recipientId?: string,
  ) {
    return this.payoutsService.findAll({ type, recipientId });
  }

  @Get('stats')
  getStats() {
    return this.payoutsService.getPayoutStats();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.payoutsService.findById(id);
  }

  @Get('recipient/:recipientId')
  findByRecipient(@Param('recipientId') recipientId: string) {
    return this.payoutsService.findByRecipient(recipientId);
  }

  @Get('recipient/:recipientId/total')
  getTotalByRecipient(@Param('recipientId') recipientId: string) {
    return this.payoutsService.getTotalPayoutsByRecipient(recipientId);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePayoutDto) {
    return this.payoutsService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.payoutsService.remove(id);
  }
}

