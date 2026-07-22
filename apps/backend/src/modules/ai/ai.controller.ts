import { Controller, Post, Get, Param, Sse } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AIService } from './ai.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Observable } from 'rxjs';

@ApiTags('AI Analysis')
@Controller('projects/:projectId/ai')
export class AIController {
  constructor(private readonly aiService: AIService) {}

  @ApiBearerAuth()
  @Post('analyze')
  @ApiOperation({ summary: 'Trigger AI problem extraction for project' })
  async triggerAnalysis(
    @Param('projectId') projectId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.aiService.triggerAnalysis(projectId, userId);
  }

  @ApiBearerAuth()
  @Sse('stream')
  @ApiOperation({ summary: 'Real-time Server-Sent Events stream for AI progress' })
  streamProgress(@Param('projectId') projectId: string): Observable<any> {
    return this.aiService.getStream(projectId);
  }
}
