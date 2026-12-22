import { UploadAttachmentUseCase } from "#src/domain/marketplace/app/use-cases/upload-attachment.ts";
import { PrismaAttachmentRepository } from "#src/infra/db/repo/prisma-attachment-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";
import { CloudinaryUploader } from "#src/infra/storage/cloudinary-uploader.ts";

export function makeUploadAttachmentUseCase() {
  const uploader = new CloudinaryUploader();
  const attachmentRepository = new PrismaAttachmentRepository();
  const usersRepository = new PrismaUsersRepository();

  return new UploadAttachmentUseCase(
    uploader,
    attachmentRepository,
    usersRepository,
  );
}
