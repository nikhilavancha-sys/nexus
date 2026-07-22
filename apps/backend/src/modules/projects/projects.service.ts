import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class ProjectsService {
  constructor(private readonly prisma: PrismaService) {}

  async createProject(userId: string, dto: { title: string; tagline: string; description: string; githubUrl?: string; liveDemoUrl?: string; isPublic?: boolean }) {
    return this.prisma.project.create({
      data: {
        userId,
        title: dto.title,
        tagline: dto.tagline,
        description: dto.description,
        githubUrl: dto.githubUrl,
        liveDemoUrl: dto.liveDemoUrl,
        isPublic: dto.isPublic ?? true,
        status: 'DRAFT',
      },
    });
  }

  async getUserProjects(userId: string) {
    return this.prisma.project.findMany({
      where: { userId, deletedAt: null },
      include: {
        evidence: true,
        aiAnalysis: true,
        problem: true,
        technologies: {
          include: { technology: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getProjectById(projectId: string, currentUserId?: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        user: {
          select: {
            id: true,
            username: true,
            fullName: true,
            avatarUrl: true,
          },
        },
        evidence: true,
        aiAnalysis: true,
        problem: {
          include: {
            challenges: true,
            inferredSkills: true,
          },
        },
        technologies: {
          include: { technology: true },
        },
      },
    });

    if (!project || project.deletedAt) {
      throw new NotFoundException('Project not found');
    }

    if (!project.isPublic && project.userId !== currentUserId) {
      throw new ForbiddenException('Private project details cannot be accessed');
    }

    // Increment view count
    await this.prisma.project.update({
      where: { id: projectId },
      data: { viewsCount: { increment: 1 } },
    });

    return project;
  }

  async updateProject(projectId: string, userId: string, dto: any) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.deletedAt) {
      throw new NotFoundException('Project not found');
    }
    if (project.userId !== userId) {
      throw new ForbiddenException('You are not authorized to update this project');
    }

    return this.prisma.project.update({
      where: { id: projectId },
      data: dto,
    });
  }

  async deleteProject(projectId: string, userId: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    if (project.userId !== userId) {
      throw new ForbiddenException('You are not authorized to delete this project');
    }

    return this.prisma.project.update({
      where: { id: projectId },
      data: { deletedAt: new Date() },
    });
  }
}
