import { Controller, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EvidenceService } from './evidence.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Evidence')
@Controller('projects/:projectId/evidence')
export class EvidenceController {
  constructor(private readonly evidenceService: EvidenceService) {}

  @ApiBearerAuth()
  @Post('upload-url')
  @ApiOperation({ summary: 'Generate S3 pre-signed URL for direct evidence file upload' })
  async getUploadUrl(
    @Param('projectId') projectId: string,
    @CurrentUser('id') userId: string,
    @Body() body: { fileName: string; fileType: string },
  ) {
    return this.evidenceService.generateUploadUrl(projectId, userId, body.fileName, body.fileType);
  }

  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Confirm file upload and record metadata' })
  async confirmUpload(
    @Param('projectId') projectId: string,
    @CurrentUser('id') userId: string,
    @Body() body: { fileName: string; fileType: string; fileSizeBytes: number; storageKey: string },
  ) {
    return this.evidenceService.confirmUpload(projectId, userId, body);
  }
}
