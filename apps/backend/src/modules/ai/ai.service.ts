import { Injectable, NotFoundException, ForbiddenException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';
import { Observable, Subject } from 'rxjs';

@Injectable()
export class AIService {
  private readonly logger = new Logger(AIService.name);
  private sseSubjects: Map<string, Subject<any>> = new Map();

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {}

  async triggerAnalysis(projectId: string, userId: string) {
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: { evidence: true },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }
    if (project.userId !== userId) {
      throw new ForbiddenException('Not authorized to run analysis');
    }

    // Upsert AI Analysis record
    const aiAnalysis = await this.prisma.aIAnalysis.upsert({
      where: { projectId },
      update: {
        status: 'PROCESSING',
        errorMessage: null,
      },
      create: {
        projectId,
        status: 'PROCESSING',
      },
    });

    await this.prisma.project.update({
      where: { id: projectId },
      data: { status: 'PENDING_ANALYSIS' },
    });

    // Run AI processing asynchronously via FastAPI AI Service
    this.runAsyncAIJob(project, aiAnalysis.id).catch((err) => {
      this.logger.error(`AI Job failed for project ${projectId}`, err);
    });

    return {
      message: 'AI Analysis job enqueued successfully',
      jobId: aiAnalysis.id,
      status: 'PROCESSING',
    };
  }

  getStream(projectId: string): Observable<any> {
    if (!this.sseSubjects.has(projectId)) {
      this.sseSubjects.set(projectId, new Subject<any>());
    }
    return this.sseSubjects.get(projectId)!.asObservable();
  }

  private async runAsyncAIJob(project: any, aiAnalysisId: string) {
    const aiServiceUrl = this.configService.get<string>('AI_SERVICE_URL') || 'http://localhost:8000';
    const subject = this.sseSubjects.get(project.id);

    try {
      if (subject) subject.next({ data: { step: 'INGESTING', message: 'Ingesting project details & evidence...' } });

      const response = await fetch(`${aiServiceUrl}/api/v1/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: project.id,
          title: project.title,
          description: project.description,
          github_url: project.githubUrl,
          evidence_texts: project.evidence.map((e: any) => e.extractedText || e.fileName),
        }),
      });

      if (!response.ok) {
        throw new Error(`AI Service returned HTTP ${response.status}`);
      }

      const result = await response.json();

      if (subject) subject.next({ data: { step: 'EXTRACTING', message: 'Extracted structured problem statement & skills.' } });

      // Save extracted problem node
      const problem = await this.prisma.problem.create({
        data: {
          projectId: project.id,
          aiAnalysisId,
          statement: result.problem_statement,
          domain: result.domain,
          difficulty: result.difficulty_rating,
          architecturePattern: result.architecture_pattern,
          summary: result.executive_summary,
          challenges: {
            create: result.challenges.map((c: any) => ({
              title: c.title,
              description: c.description,
              resolution: c.resolution,
            })),
          },
        },
      });

      // Save inferred skills
      for (const skill of result.inferred_skills) {
        await this.prisma.inferredSkill.create({
          data: {
            userId: project.userId,
            problemId: problem.id,
            skillName: skill.skill_name,
            evidenceSummary: skill.evidence_summary,
            confidenceScore: skill.confidence,
          },
        });
      }

      // Update AI Analysis record status
      await this.prisma.aIAnalysis.update({
        where: { id: aiAnalysisId },
        data: {
          status: 'COMPLETED',
          confidenceScore: result.confidence_score,
          reasoning: result.reasoning,
          rawResponse: result,
          completedAt: new Date(),
        },
      });

      await this.prisma.project.update({
        where: { id: project.id },
        data: { status: 'ANALYZED' },
      });

      if (subject) {
        subject.next({ data: { step: 'COMPLETED', message: 'AI Analysis complete!', result } });
        subject.complete();
        this.sseSubjects.delete(project.id);
      }
    } catch (err: any) {
      this.logger.error(`AI job execution error: ${err.message}`);
      await this.prisma.aIAnalysis.update({
        where: { id: aiAnalysisId },
        data: {
          status: 'FAILED',
          errorMessage: err.message,
        },
      });
      await this.prisma.project.update({
        where: { id: project.id },
        data: { status: 'FAILED' },
      });

      if (subject) {
        subject.next({ data: { step: 'FAILED', error: err.message } });
        subject.complete();
        this.sseSubjects.delete(project.id);
      }
    }
  }
}
