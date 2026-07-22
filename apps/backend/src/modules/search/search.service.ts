import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class SearchService {
  constructor(private readonly prisma: PrismaService) {}

  async searchProblems(query: string, domain?: string, difficulty?: number, limit = 10) {
    // Relational & text match search across Problems & Projects
    const problems = await this.prisma.problem.findMany({
      where: {
        AND: [
          domain ? { domain: { contains: domain, mode: 'insensitive' } } : {},
          difficulty ? { difficulty: Number(difficulty) } : {},
          {
            OR: [
              { statement: { contains: query, mode: 'insensitive' } },
              { summary: { contains: query, mode: 'insensitive' } },
              { domain: { contains: query, mode: 'insensitive' } },
              { architecturePattern: { contains: query, mode: 'insensitive' } },
            ],
          },
        ],
      },
      include: {
        project: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                fullName: true,
                avatarUrl: true,
              },
            },
            technologies: {
              include: { technology: true },
            },
          },
        },
        challenges: true,
        inferredSkills: true,
      },
      take: Number(limit),
    });

    return {
      query,
      total: problems.length,
      results: problems.map((p) => ({
        problemId: p.id,
        statement: p.statement,
        domain: p.domain,
        difficulty: p.difficulty,
        summary: p.summary,
        architecturePattern: p.architecturePattern,
        project: {
          id: p.project.id,
          title: p.project.title,
          githubUrl: p.project.githubUrl,
          solver: p.project.user,
          technologies: p.project.technologies.map((t) => t.technology.name),
        },
      })),
    };
  }

  async searchSolvers(skillOrDomain: string) {
    const skills = await this.prisma.inferredSkill.findMany({
      where: {
        OR: [
          { skillName: { contains: skillOrDomain, mode: 'insensitive' } },
          { evidenceSummary: { contains: skillOrDomain, mode: 'insensitive' } },
        ],
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
        problem: {
          include: { project: true },
        },
      },
      orderBy: { confidenceScore: 'desc' },
      take: 20,
    });

    return {
      query: skillOrDomain,
      solvers: skills.map((s) => ({
        skillName: s.skillName,
        confidenceScore: s.confidenceScore,
        evidenceSummary: s.evidenceSummary,
        user: {
          id: s.user.id,
          username: s.user.username,
          fullName: s.user.fullName,
          headline: s.user.profile?.headline,
          avatarUrl: s.user.avatarUrl,
        },
        provenInProject: {
          id: s.problem.project.id,
          title: s.problem.project.title,
        },
      })),
    };
  }
}
