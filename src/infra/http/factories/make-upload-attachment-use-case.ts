import { UploadAttachmentUseCase } from "#src/domain/catalog/app/use-cases/upload-attachment.ts";
import { CatalogUsersRepositoryAdapter } from "#src/infra/adapters/catalog-users-repository-adapter.ts";
import { PrismaAttachmentRepository } from "#src/infra/db/repo/prisma-attachment-repository.ts";
import { PrismaUsersRepository } from "#src/infra/db/repo/prisma-users-repository.ts";
import { CloudinaryUploader } from "#src/infra/storage/cloudinary-uploader.ts";

export function makeUploadAttachmentUseCase() {
  const uploader = new CloudinaryUploader();
  const attachmentRepository = new PrismaAttachmentRepository();
  const usersRepository = new PrismaUsersRepository();
  const userGateway = new CatalogUsersRepositoryAdapter(usersRepository);

  return new UploadAttachmentUseCase(
    uploader,
    attachmentRepository,
    userGateway,
  );
}
