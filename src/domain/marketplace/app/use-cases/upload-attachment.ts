import { Either, left, right } from "@/core/either";
import { ResourceNotFoundError } from "@/core/errors/resource-not-found-error";
import { UserNotAllowedError } from "@/core/errors/user-not-allowed-error";
import { AttachmentRepository } from "../repo/attachment-repository";
import { UsersRepository } from "../repo/users-repository";
import { Attachment } from "@/domain/marketplace/enterprise/entities/attachment";
import { Uploader } from "../storage/uploader";

interface UploadAttachmentUseCaseRequest {
  userId: string;
  fileName: string;
  fileType: string;
  body: Buffer;
}

type UploadAttachmentUseCaseResponse = Either<
  ResourceNotFoundError | UserNotAllowedError,
  {
    attachment: Attachment;
  }
>;

export class UploadAttachmentUseCase {
  constructor(
    private uploader: Uploader,
    private attachmentRepository: AttachmentRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    userId,
    fileName,
    fileType,
    body,
  }: UploadAttachmentUseCaseRequest): Promise<UploadAttachmentUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError());
    }

    if (user.role.value !== "Seller") {
      return left(new UserNotAllowedError());
    }

    const { url } = await this.uploader.upload({
      fileName,
      fileType,
      body,
    });

    const attachment = Attachment.create({
      link: url,
    });

    const createdAttachment = await this.attachmentRepository.create(attachment);

    return right({
      attachment: createdAttachment,
    });
  }
}
