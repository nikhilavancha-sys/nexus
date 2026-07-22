import { Controller, Post, Get, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Create a new project' })
  async createProject(
    @CurrentUser('id') userId: string,
    @Body() body: { title: string; tagline: string; description: string; githubUrl?: string; liveDemoUrl?: string; isPublic?: boolean },
  ) {
    return this.projectsService.createProject(userId, body);
  }

  @ApiBearerAuth()
  @Get('my-projects')
  @ApiOperation({ summary: 'Get all projects created by current user' })
  async getUserProjects(@CurrentUser('id') userId: string) {
    return this.projectsService.getUserProjects(userId);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Get public project details and AI insights by ID' })
  async getProjectById(
    @Param('id') projectId: string,
    @CurrentUser('id') userId?: string,
  ) {
    return this.projectsService.getProjectById(projectId, userId);
  }

  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Update project details' })
  async updateProject(
    @Param('id') projectId: string,
    @CurrentUser('id') userId: string,
    @Body() body: any,
  ) {
    return this.projectsService.updateProject(projectId, userId, body);
  }

  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete a project' })
  async deleteProject(
    @Param('id') projectId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.projectsService.deleteProject(projectId, userId);
  }
}
