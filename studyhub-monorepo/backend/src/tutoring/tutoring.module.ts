import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TutoringService } from './tutoring.service';
import { TutoringController } from './tutoring.controller';
import { Booking, BookingSchema } from './schemas/booking.schema';
import { TutorRating, TutorRatingSchema } from './schemas/tutor-rating.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Booking.name, schema: BookingSchema },
      { name: TutorRating.name, schema: TutorRatingSchema },
    ]),
  ],
  controllers: [TutoringController],
  providers: [TutoringService],
  exports: [TutoringService],
})
export class TutoringModule {}

