import { Attachment } from "#src/domain/marketplace/enterprise/entities/attachment.ts";

export class AttachmentPresenter {
  static toHTTP(attachment: Attachment) {
    return {
      id: attachment.id.toString(),
      link: attachment.link,
    };
  }
}
