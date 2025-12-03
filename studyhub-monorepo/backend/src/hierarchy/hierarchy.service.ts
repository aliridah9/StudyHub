import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Grade, GradeDocument } from './schemas/grade.schema';
import { Subject, SubjectDocument } from './schemas/subject.schema';
import { Chapter, ChapterDocument } from './schemas/chapter.schema';
import {
  CreateGradeDto,
  UpdateGradeDto,
  CreateSubjectDto,
  UpdateSubjectDto,
  CreateChapterDto,
  UpdateChapterDto,
} from './dto';

@Injectable()
export class HierarchyService {
  constructor(
    @InjectModel(Grade.name) private gradeModel: Model<GradeDocument>,
    @InjectModel(Subject.name) private subjectModel: Model<SubjectDocument>,
    @InjectModel(Chapter.name) private chapterModel: Model<ChapterDocument>,
  ) {}

  // Grades
  async createGrade(createGradeDto: CreateGradeDto): Promise<GradeDocument> {
    const grade = new this.gradeModel(createGradeDto);
    return grade.save();
  }

  async findAllGrades(): Promise<GradeDocument[]> {
    return this.gradeModel.find().sort({ order: 1 }).exec();
  }

  async findGradeById(id: string): Promise<GradeDocument> {
    const grade = await this.gradeModel.findById(id);
    if (!grade) {
      throw new NotFoundException('Grade not found');
    }
    return grade;
  }

  async updateGrade(id: string, updateGradeDto: UpdateGradeDto): Promise<GradeDocument> {
    const grade = await this.gradeModel.findByIdAndUpdate(id, updateGradeDto, { new: true });
    if (!grade) {
      throw new NotFoundException('Grade not found');
    }
    return grade;
  }

  async removeGrade(id: string): Promise<void> {
    const result = await this.gradeModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Grade not found');
    }
    // Also delete related subjects and chapters
    const subjects = await this.subjectModel.find({ gradeId: id });
    for (const subject of subjects) {
      await this.chapterModel.deleteMany({ subjectId: subject._id });
    }
    await this.subjectModel.deleteMany({ gradeId: id });
  }

  // Subjects
  async createSubject(createSubjectDto: CreateSubjectDto): Promise<SubjectDocument> {
    const subject = new this.subjectModel(createSubjectDto);
    return subject.save();
  }

  async findAllSubjects(): Promise<SubjectDocument[]> {
    return this.subjectModel.find().populate('gradeId').sort({ order: 1 }).exec();
  }

  async findSubjectsByGrade(gradeId: string): Promise<SubjectDocument[]> {
    return this.subjectModel.find({ gradeId }).sort({ order: 1 }).exec();
  }

  async findSubjectById(id: string): Promise<SubjectDocument> {
    const subject = await this.subjectModel.findById(id).populate('gradeId');
    if (!subject) {
      throw new NotFoundException('Subject not found');
    }
    return subject;
  }

  async updateSubject(id: string, updateSubjectDto: UpdateSubjectDto): Promise<SubjectDocument> {
    const subject = await this.subjectModel.findByIdAndUpdate(id, updateSubjectDto, { new: true });
    if (!subject) {
      throw new NotFoundException('Subject not found');
    }
    return subject;
  }

  async removeSubject(id: string): Promise<void> {
    const result = await this.subjectModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Subject not found');
    }
    // Also delete related chapters
    await this.chapterModel.deleteMany({ subjectId: id });
  }

  // Chapters
  async createChapter(createChapterDto: CreateChapterDto): Promise<ChapterDocument> {
    const chapter = new this.chapterModel(createChapterDto);
    return chapter.save();
  }

  async findAllChapters(): Promise<ChapterDocument[]> {
    return this.chapterModel.find().populate('subjectId').sort({ order: 1 }).exec();
  }

  async findChaptersBySubject(subjectId: string): Promise<ChapterDocument[]> {
    return this.chapterModel.find({ subjectId }).sort({ order: 1 }).exec();
  }

  async findChapterById(id: string): Promise<ChapterDocument> {
    const chapter = await this.chapterModel.findById(id).populate('subjectId');
    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }
    return chapter;
  }

  async updateChapter(id: string, updateChapterDto: UpdateChapterDto): Promise<ChapterDocument> {
    const chapter = await this.chapterModel.findByIdAndUpdate(id, updateChapterDto, { new: true });
    if (!chapter) {
      throw new NotFoundException('Chapter not found');
    }
    return chapter;
  }

  async removeChapter(id: string): Promise<void> {
    const result = await this.chapterModel.findByIdAndDelete(id);
    if (!result) {
      throw new NotFoundException('Chapter not found');
    }
  }

  // Full hierarchy
  async getFullHierarchy() {
    const grades = await this.gradeModel.find().sort({ order: 1 }).lean();
    
    const hierarchy = await Promise.all(
      grades.map(async (grade) => {
        const subjects = await this.subjectModel.find({ gradeId: grade._id }).sort({ order: 1 }).lean();
        
        const subjectsWithChapters = await Promise.all(
          subjects.map(async (subject) => {
            const chapters = await this.chapterModel.find({ subjectId: subject._id }).sort({ order: 1 }).lean();
            return { ...subject, chapters };
          })
        );
        
        return { ...grade, subjects: subjectsWithChapters };
      })
    );
    
    return hierarchy;
  }
}

