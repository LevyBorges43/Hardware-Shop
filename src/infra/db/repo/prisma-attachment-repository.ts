import type { AttachmentRepository } from "#src/domain/marketplace/app/repo/attachment-repository.ts";
import { Attachment } from "#src/domain/marketplace/enterprise/entities/attachment.ts";
import { db } from "../libs/prisma.ts";
import { PrismaAttachmentMapper } from "../mappers/prisma-attachment-mapper.ts";

export class PrismaAttachmentRepository implements AttachmentRepository {
  async create(attachment: Attachment): Promise<Attachment> {
    const createdAttachment = await db.attachment.create({
      data: PrismaAttachmentMapper.toPrisma(attachment),
    });

    return PrismaAttachmentMapper.toDomain(createdAttachment);
  }

  async findById(id: string): Promise<Attachment | null> {
    const attachment = await db.attachment.findUnique({
      where: { id },
    });

    if (!attachment) {
      return null;
    }

    return PrismaAttachmentMapper.toDomain(attachment);
  }
}
