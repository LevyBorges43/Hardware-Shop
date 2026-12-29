import type { AttachmentRepository } from "#src/domain/catalog/app/repo/attachment-repository.ts";
import { Attachment } from "#src/domain/catalog/enterprise/entities/attachment.ts";

export class InMemoryAttachmentRepository implements AttachmentRepository {
  public items: Attachment[] = [];

  async create(attachment: Attachment): Promise<Attachment> {
    this.items.push(attachment);
    return attachment;
  }

  async findById(id: string): Promise<Attachment | null> {
    const attachment = this.items.find((item) => item.id.toString() === id);
    return attachment ?? null;
  }
}
