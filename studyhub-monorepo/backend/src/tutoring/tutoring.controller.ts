import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
} from '@nestjs/common';
import { TutoringService } from './tutoring.service';
import { CreateBookingDto, UpdateBookingDto, CancelBookingDto, CreateRatingDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import { UserRole } from '../common/enums';
import { UserDocument } from '../users/schemas/user.schema';

@Controller('tutoring')
@UseGuards(JwtAuthGuard)
export class TutoringController {
  constructor(private readonly tutoringService: TutoringService) {}

  // Bookings
  @Post('bookings')
  createBooking(@Body() dto: CreateBookingDto, @CurrentUser() user: UserDocument) {
    return this.tutoringService.createBooking(dto, user._id.toString());
  }

  @Get('bookings')
  findMyBookings(@CurrentUser() user: UserDocument) {
    return this.tutoringService.findMyBookings(user._id.toString(), user.role);
  }

  @Get('bookings/all')
  @UseGuards(RolesGuard)
  @Roles(UserRole.Admin)
  findAllBookings() {
    return this.tutoringService.findAllBookings();
  }

  @Get('bookings/:id')
  findBookingById(@Param('id') id: string) {
    return this.tutoringService.findBookingById(id);
  }

  @Patch('bookings/:id')
  updateBooking(
    @Param('id') id: string,
    @Body() dto: UpdateBookingDto,
    @CurrentUser() user: UserDocument,
  ) {
    return this.tutoringService.updateBooking(id, dto, user);
  }

  @Patch('bookings/:id/cancel')
  cancelBooking(
    @Param('id') id: string,
    @Body() dto: CancelBookingDto,
    @CurrentUser() user: UserDocument,
  ) {
    return this.tutoringService.cancelBooking(id, dto, user);
  }

  @Patch('bookings/:id/complete')
  @UseGuards(RolesGuard)
  @Roles(UserRole.Tutor, UserRole.Admin)
  completeBooking(@Param('id') id: string, @CurrentUser() user: UserDocument) {
    return this.tutoringService.completeBooking(id, user);
  }

  // Ratings
  @Post('ratings')
  createRating(@Body() dto: CreateRatingDto, @CurrentUser() user: UserDocument) {
    return this.tutoringService.createRating(dto, user._id.toString());
  }

  @Get('ratings/:tutorId')
  findRatingsByTutor(@Param('tutorId') tutorId: string) {
    return this.tutoringService.findRatingsByTutor(tutorId);
  }

  @Get('ratings/:tutorId/average')
  getTutorAverageRating(@Param('tutorId') tutorId: string) {
    return this.tutoringService.getTutorAverageRating(tutorId);
  }
}

