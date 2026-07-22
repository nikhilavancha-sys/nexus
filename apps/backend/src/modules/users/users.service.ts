import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getCurrentUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        inferredSkills: {
          include: {
            technology: true,
            problem: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException('User profile not found');
    }

    const { passwordHash: _, ...rest } = user;
    return rest;
  }

  async getPublicProfile(username: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: {
        profile: true,
        projects: {
          where: { isPublic: true },
          include: {
            problem: true,
            technologies: {
              include: { technology: true },
            },
          },
        },
        inferredSkills: {
          include: {
            technology: true,
            problem: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User with username ${username} not found`);
    }

    const { passwordHash: _, email: __, ...publicUser } = user;
    return publicUser;
  }

  async updateProfile(userId: string, updateData: { headline?: string; bio?: string; githubUsername?: string; websiteUrl?: string }) {
    return this.prisma.profile.update({
      where: { userId },
      data: updateData,
    });
  }
}
