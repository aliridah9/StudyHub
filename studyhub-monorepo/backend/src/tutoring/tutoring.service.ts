import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Booking, BookingDocument } from './schemas/booking.schema';
import { TutorRating, TutorRatingDocument } from './schemas/tutor-rating.schema';
import { CreateBookingDto, UpdateBookingDto, CancelBookingDto, CreateRatingDto } from './dto';
import { UserDocument } from '../users/schemas/user.schema';
import { BookingStatus, UserRole } from '../common/enums';

@Injectable()
export class TutoringService {
  constructor(
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(TutorRating.name) private ratingModel: Model<TutorRatingDocument>,
  ) {}

  // Bookings
  async createBooking(dto: CreateBookingDto, studentId: string): Promise<BookingDocument> {
    const sessionDate = new Date(dto.sessionDateTime);
    
    // Validate session is in the future
    if (sessionDate <= new Date()) {
      throw new BadRequestException('Session must be scheduled in the future');
    }

    const booking = new this.bookingModel({
      ...dto,
      studentId: new Types.ObjectId(studentId),
      tutorId: new Types.ObjectId(dto.tutorId),
      sessionDateTime: sessionDate,
      status: BookingStatus.Pending,
    });
    return booking.save();
  }

  async findBookingById(id: string): Promise<BookingDocument> {
    const booking = await this.bookingModel
      .findById(id)
      .populate('studentId', '-password')
      .populate('tutorId', '-password')
      .populate('subjectId');
    
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }
    return booking;
  }

  async findMyBookings(userId: string, role: UserRole): Promise<BookingDocument[]> {
    const query: any = {};
    
    if (role === UserRole.Student) {
      query.studentId = new Types.ObjectId(userId);
    } else if (role === UserRole.Tutor) {
      query.tutorId = new Types.ObjectId(userId);
    } else {
      // Admin can see all
      query.$or = [
        { studentId: new Types.ObjectId(userId) },
        { tutorId: new Types.ObjectId(userId) },
      ];
    }

    return this.bookingModel
      .find(query)
      .populate('studentId', '-password')
      .populate('tutorId', '-password')
      .populate('subjectId')
      .sort({ sessionDateTime: -1 })
      .exec();
  }

  async findAllBookings(): Promise<BookingDocument[]> {
    return this.bookingModel
      .find()
      .populate('studentId', '-password')
      .populate('tutorId', '-password')
      .populate('subjectId')
      .sort({ sessionDateTime: -1 })
      .exec();
  }

  async findBookingsByTutor(tutorId: string): Promise<BookingDocument[]> {
    return this.bookingModel
      .find({ tutorId: new Types.ObjectId(tutorId) })
      .populate('studentId', '-password')
      .sort({ sessionDateTime: -1 })
      .exec();
  }

  async updateBooking(id: string, dto: UpdateBookingDto, user: UserDocument): Promise<BookingDocument> {
    const booking = await this.bookingModel.findById(id);
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const isStudent = booking.studentId.toString() === user._id.toString();
    const isTutor = booking.tutorId.toString() === user._id.toString();
    const isAdmin = user.role === UserRole.Admin;

    if (!isStudent && !isTutor && !isAdmin) {
      throw new ForbiddenException('You do not have permission to update this booking');
    }

    // Tutors can confirm bookings
    if (dto.status === BookingStatus.Confirmed && !isTutor && !isAdmin) {
      throw new ForbiddenException('Only tutors can confirm bookings');
    }

    return this.bookingModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('studentId', '-password')
      .populate('tutorId', '-password') as Promise<BookingDocument>;
  }

  async cancelBooking(id: string, dto: CancelBookingDto, user: UserDocument): Promise<BookingDocument> {
    const booking = await this.bookingModel.findById(id);
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const isStudent = booking.studentId.toString() === user._id.toString();
    const isTutor = booking.tutorId.toString() === user._id.toString();
    const isAdmin = user.role === UserRole.Admin;

    // Only student or tutor can cancel (as per requirements)
    if (!isStudent && !isTutor) {
      throw new ForbiddenException('Only the student or tutor involved can cancel this booking');
    }

    // Check 24-hour cancellation policy
    const now = new Date();
    const sessionDate = new Date(booking.sessionDateTime);
    const hoursDifference = (sessionDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    if (hoursDifference < 24 && !isAdmin) {
      throw new ForbiddenException(
        'Cancellation is only allowed more than 24 hours before the session'
      );
    }

    // Only allow cancellation for Pending or Confirmed bookings
    if (![BookingStatus.Pending, BookingStatus.Confirmed].includes(booking.status)) {
      throw new BadRequestException('Cannot cancel a booking that is already cancelled or completed');
    }

    return this.bookingModel
      .findByIdAndUpdate(
        id,
        {
          status: BookingStatus.Cancelled,
          cancellationTimestamp: new Date(),
        },
        { new: true },
      )
      .populate('studentId', '-password')
      .populate('tutorId', '-password') as Promise<BookingDocument>;
  }

  async completeBooking(id: string, user: UserDocument): Promise<BookingDocument> {
    const booking = await this.bookingModel.findById(id);
    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const isTutor = booking.tutorId.toString() === user._id.toString();
    const isAdmin = user.role === UserRole.Admin;

    if (!isTutor && !isAdmin) {
      throw new ForbiddenException('Only the tutor can mark the booking as completed');
    }

    return this.bookingModel
      .findByIdAndUpdate(
        id,
        { status: BookingStatus.Completed },
        { new: true },
      )
      .populate('studentId', '-password')
      .populate('tutorId', '-password') as Promise<BookingDocument>;
  }

  // Ratings
  async createRating(dto: CreateRatingDto, studentId: string): Promise<TutorRatingDocument> {
    const rating = new this.ratingModel({
      ...dto,
      studentId: new Types.ObjectId(studentId),
      tutorId: new Types.ObjectId(dto.tutorId),
      bookingId: dto.bookingId ? new Types.ObjectId(dto.bookingId) : undefined,
    });
    return rating.save();
  }

  async findRatingsByTutor(tutorId: string): Promise<TutorRatingDocument[]> {
    return this.ratingModel
      .find({ tutorId: new Types.ObjectId(tutorId) })
      .populate('studentId', '-password')
      .sort({ createdAt: -1 })
      .exec();
  }

  async getTutorAverageRating(tutorId: string): Promise<{ average: number; count: number }> {
    const ratings = await this.ratingModel.find({ tutorId: new Types.ObjectId(tutorId) });
    
    if (ratings.length === 0) {
      return { average: 0, count: 0 };
    }

    const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
    return {
      average: Math.round((sum / ratings.length) * 10) / 10,
      count: ratings.length,
    };
  }
}

