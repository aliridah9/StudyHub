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
import { HierarchyService } from './hierarchy.service';
import {
  CreateGradeDto,
  UpdateGradeDto,
  CreateSubjectDto,
  UpdateSubjectDto,
  CreateChapterDto,
  UpdateChapterDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators';
import { UserRole } from '../common/enums';

@Controller('hierarchy')
export class HierarchyController {
  constructor(private readonly hierarchyService: HierarchyService) {}

  // Full Hierarchy (public)
  @Get()
  getFullHierarchy() {
    return this.hierarchyService.getFullHierarchy();
  }

  // Grades
  @Get('grades')
  findAllGrades() {
    return this.hierarchyService.findAllGrades();
  }

  @Get('grades/:id')
  findOneGrade(@Param('id') id: string) {
    return this.hierarchyService.findGradeById(id);
  }

  @Post('grades')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  createGrade(@Body() createGradeDto: CreateGradeDto) {
    return this.hierarchyService.createGrade(createGradeDto);
  }

  @Patch('grades/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  updateGrade(@Param('id') id: string, @Body() updateGradeDto: UpdateGradeDto) {
    return this.hierarchyService.updateGrade(id, updateGradeDto);
  }

  @Delete('grades/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  removeGrade(@Param('id') id: string) {
    return this.hierarchyService.removeGrade(id);
  }

  // Subjects
  @Get('subjects')
  findAllSubjects(@Query('gradeId') gradeId?: string) {
    if (gradeId) {
      return this.hierarchyService.findSubjectsByGrade(gradeId);
    }
    return this.hierarchyService.findAllSubjects();
  }

  @Get('subjects/:id')
  findOneSubject(@Param('id') id: string) {
    return this.hierarchyService.findSubjectById(id);
  }

  @Post('subjects')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  createSubject(@Body() createSubjectDto: CreateSubjectDto) {
    return this.hierarchyService.createSubject(createSubjectDto);
  }

  @Patch('subjects/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  updateSubject(@Param('id') id: string, @Body() updateSubjectDto: UpdateSubjectDto) {
    return this.hierarchyService.updateSubject(id, updateSubjectDto);
  }

  @Delete('subjects/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  removeSubject(@Param('id') id: string) {
    return this.hierarchyService.removeSubject(id);
  }

  // Chapters
  @Get('chapters')
  findAllChapters(@Query('subjectId') subjectId?: string) {
    if (subjectId) {
      return this.hierarchyService.findChaptersBySubject(subjectId);
    }
    return this.hierarchyService.findAllChapters();
  }

  @Get('chapters/:id')
  findOneChapter(@Param('id') id: string) {
    return this.hierarchyService.findChapterById(id);
  }

  @Post('chapters')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  createChapter(@Body() createChapterDto: CreateChapterDto) {
    return this.hierarchyService.createChapter(createChapterDto);
  }

  @Patch('chapters/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  updateChapter(@Param('id') id: string, @Body() updateChapterDto: UpdateChapterDto) {
    return this.hierarchyService.updateChapter(id, updateChapterDto);
  }

  @Delete('chapters/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin)
  removeChapter(@Param('id') id: string) {
    return this.hierarchyService.removeChapter(id);
  }
}

