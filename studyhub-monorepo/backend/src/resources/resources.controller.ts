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
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { ResourcesService } from './resources.service';
import { CreateResourceDto, UpdateResourceDto, ReportResourceDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles, CurrentUser } from '../common/decorators';
import { UserRole, ResourceStatus } from '../common/enums';
import { UserDocument } from '../users/schemas/user.schema';

@Controller('resources')
export class ResourcesController {
  constructor(private readonly resourcesService: ResourcesService) {}

  // Public: Get approved resources
  @Get()
  findApproved(
    @Query('gradeId') gradeId?: string,
    @Query('subjectId') subjectId?: string,
    @Query('chapterId') chapterId?: string,
    @Query('type') type?: string,
  ) {
    return this.resourcesService.findApproved({ gradeId, subjectId, chapterId, type });
  }

  // Protected: Get all resources (admin/mod)
  @Get('all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin, UserRole.Moderator)
  findAll(
    @Query('gradeId') gradeId?: string,
    @Query('subjectId') subjectId?: string,
    @Query('chapterId') chapterId?: string,
    @Query('type') type?: string,
    @Query('status') status?: string,
  ) {
    return this.resourcesService.findAll({ gradeId, subjectId, chapterId, type, status });
  }

  // Get pending resources for moderation
  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin, UserRole.Moderator)
  findPending() {
    return this.resourcesService.findPending();
  }

  // Get reported resources for moderation
  @Get('reported')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin, UserRole.Moderator)
  findReported() {
    return this.resourcesService.findReported();
  }

  // Get my resources (contributor)
  @Get('my')
  @UseGuards(JwtAuthGuard)
  findMyResources(@CurrentUser() user: UserDocument) {
    return this.resourcesService.findByContributor(user._id.toString());
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.resourcesService.findById(id);
  }

  // Create resource (Contributor, Admin)
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Contributor, UserRole.Admin)
  create(@Body() createResourceDto: CreateResourceDto, @CurrentUser() user: UserDocument) {
    return this.resourcesService.create(createResourceDto, user._id.toString());
  }

  // Upload file
  @Post('upload')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Contributor, UserRole.Admin)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
      limits: {
        fileSize: 50 * 1024 * 1024, // 50MB limit
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return {
      filePath: `/uploads/${file.filename}`,
      originalName: file.originalname,
      size: file.size,
    };
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  update(
    @Param('id') id: string,
    @Body() updateResourceDto: UpdateResourceDto,
    @CurrentUser() user: UserDocument,
  ) {
    return this.resourcesService.update(id, updateResourceDto, user);
  }

  // Approve/Reject resource (Moderator, Admin)
  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.Admin, UserRole.Moderator)
  updateStatus(@Param('id') id: string, @Body('status') status: ResourceStatus) {
    return this.resourcesService.updateStatus(id, status);
  }

  // Report resource
  @Post(':id/report')
  @UseGuards(JwtAuthGuard)
  report(@Param('id') id: string, @Body() reportDto: ReportResourceDto) {
    return this.resourcesService.report(id, reportDto);
  }

  // Track engagement
  @Post(':id/view')
  trackView(@Param('id') id: string) {
    return this.resourcesService.incrementEngagement(id);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string, @CurrentUser() user: UserDocument) {
    return this.resourcesService.remove(id, user);
  }
}

