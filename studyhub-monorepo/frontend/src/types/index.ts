export enum UserRole {
  Student = 'Student',
  Contributor = 'Contributor',
  Tutor = 'Tutor',
  Moderator = 'Moderator',
  Admin = 'Admin',
}

export enum SubscriptionPlan {
  None = 'None',
  Base = 'Base',
  Premium = 'Premium',
}

export enum ResourceType {
  Test = 'Test',
  Note = 'Note',
  MindMap = 'MindMap',
  Video = 'Video',
}

export enum ResourceStatus {
  Pending = 'Pending',
  Approved = 'Approved',
  Rejected = 'Rejected',
}

export enum BookingStatus {
  Pending = 'Pending',
  Confirmed = 'Confirmed',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export enum PayoutType {
  Contributor = 'Contributor',
  Tutor = 'Tutor',
}

export interface User {
  id: string;
  _id?: string;
  email: string;
  role: UserRole;
  subscriptionPlan: SubscriptionPlan;
  isVerified: boolean;
  firstName?: string;
  lastName?: string;
  parentEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface Grade {
  _id: string;
  name: string;
  description?: string;
  order: number;
  subjects?: Subject[];
}

export interface Subject {
  _id: string;
  name: string;
  description?: string;
  gradeId: string | Grade;
  order: number;
  chapters?: Chapter[];
}

export interface Chapter {
  _id: string;
  name: string;
  description?: string;
  subjectId: string | Subject;
  order: number;
}

export interface Resource {
  _id: string;
  title: string;
  description?: string;
  gradeId: string | Grade;
  subjectId: string | Subject;
  chapterId: string | Chapter;
  type: ResourceType;
  filePath?: string;
  fileUrl?: string;
  contributorId: string | User;
  status: ResourceStatus;
  engagementCount: number;
  isReported: boolean;
  reportReason?: string;
  isPremium: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  _id: string;
  title: string;
  content: string;
  authorId: string | User;
  subjectId?: string | Subject;
  chapterId?: string | Chapter;
  upvotes: number;
  upvotedBy: string[];
  isReported: boolean;
  reportReason?: string;
  isResolved: boolean;
  isPriority: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Answer {
  _id: string;
  content: string;
  questionId: string | Question;
  authorId: string | User;
  upvotes: number;
  upvotedBy: string[];
  isAccepted: boolean;
  isReported: boolean;
  reportReason?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  _id: string;
  studentId: string | User;
  tutorId: string | User;
  sessionDateTime: string;
  status: BookingStatus;
  cancellationTimestamp?: string;
  notes?: string;
  durationMinutes: number;
  subjectId?: string | Subject;
  createdAt: string;
  updatedAt: string;
}

export interface TutorRating {
  _id: string;
  tutorId: string | User;
  studentId: string | User;
  bookingId?: string | Booking;
  rating: number;
  review?: string;
  createdAt: string;
}

export interface Payout {
  _id: string;
  recipientId: string | User;
  amount: number;
  type: PayoutType;
  date: string;
  notes?: string;
  processedBy?: string | User;
  createdAt: string;
}

export interface HierarchyItem extends Grade {
  subjects: (Subject & { chapters: Chapter[] })[];
}

