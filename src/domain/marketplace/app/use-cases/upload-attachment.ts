import { type Either, left, right } from "#src/core/either.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import type { AttachmentRepository } from "../repo/attachment-repository.ts";
import type { UsersRepository } from "#src/domain/accounts/app/repo/users-repository.ts";
import { Attachment } from "#src/domain/marketplace/enterprise/entities/attachment.ts";
import type { Uploader } from "../storage/uploader.ts";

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
  private uploader: Uploader;
  private attachmentRepository: AttachmentRepository;
  private usersRepository: UsersRepository;

  constructor(
    uploader: Uploader,
    attachmentRepository: AttachmentRepository,
    usersRepository: UsersRepository,
  ) {
    this.uploader = uploader;
    this.attachmentRepository = attachmentRepository;
    this.usersRepository = usersRepository;
  }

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
