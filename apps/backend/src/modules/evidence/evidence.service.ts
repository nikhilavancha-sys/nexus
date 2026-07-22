import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { PrismaService } from '../../database/prisma.service';
import { v4 as uuidv4 } from 'crypto';

@Injectable()
export class EvidenceService {
  private s3Client: S3Client;
  private bucketName: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
  ) {
    const endpoint = this.configService.get<string>('S3_ENDPOINT') || 'http://localhost:9000';
    const accessKeyId = this.configService.get<string>('S3_ACCESS_KEY') || 'minio_admin';
    const secretAccessKey = this.configService.get<string>('S3_SECRET_KEY') || 'minio_password';
    const region = this.configService.get<string>('S3_REGION') || 'us-east-1';

    this.bucketName = this.configService.get<string>('S3_BUCKET_NAME') || 'nexus-evidence';

    this.s3Client = new S3Client({
      endpoint,
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
      forcePathStyle: true,
    });
  }

  async generateUploadUrl(projectId: string, userId: string, fileName: string, fileType: string) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    if (project.userId !== userId) {
      throw new ForbiddenException('Not authorized to attach evidence to this project');
    }

    const storageKey = `evidence/${projectId}/${uuidv4()}-${fileName}`;
    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: storageKey,
      ContentType: fileType,
    });

    const uploadUrl = await getSignedUrl(this.s3Client, command, { expiresIn: 900 });

    return {
      uploadUrl,
      storageKey,
      fileName,
    };
  }

  async confirmUpload(projectId: string, userId: string, dto: { fileName: string; fileType: string; fileSizeBytes: number; storageKey: string }) {
    const project = await this.prisma.project.findUnique({ where: { id: projectId } });
    if (!project || project.userId !== userId) {
      throw new ForbiddenException('Not authorized');
    }

    return this.prisma.projectEvidence.create({
      data: {
        projectId,
        fileName: dto.fileName,
        fileType: dto.fileType,
        fileSizeBytes: dto.fileSizeBytes,
        storageKey: dto.storageKey,
        extractedText: `Extracted content for ${dto.fileName}`,
      },
    });
  }
}
