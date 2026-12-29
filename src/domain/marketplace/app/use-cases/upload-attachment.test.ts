import { beforeEach, describe, expect, it } from "vitest";
import { InMemoryAttachmentRepository } from "#test/repo/in-memory-attachment-repository.ts";
import { InMemoryUsersRepository } from "#test/repo/in-memory-users-repository.ts";
import { FakeUploader } from "#test/repo/fake-uploader.ts";
import { makeUser } from "#test/factories/makeUser.ts";
import { Role } from "#src/domain/accounts/enterprise/value-objects/role.ts";
import { UserNotAllowedError } from "#src/core/errors/user-not-allowed-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { UploadAttachmentUseCase } from "./upload-attachment.ts";

let inMemoryAttachmentRepository: InMemoryAttachmentRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;
let fakeUploader: FakeUploader;
let sut: UploadAttachmentUseCase;

describe("Upload Attachment Use Case", () => {
  beforeEach(() => {
    inMemoryAttachmentRepository = new InMemoryAttachmentRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    fakeUploader = new FakeUploader();
    sut = new UploadAttachmentUseCase(
      fakeUploader,
      inMemoryAttachmentRepository,
      inMemoryUsersRepository,
    );
  });

  it("should be able to upload an attachment as a seller", async () => {
    const seller = await makeUser({
      role: Role.fromString("seller"),
    });
    await inMemoryUsersRepository.create(seller);

    const result = await sut.execute({
      userId: seller.id.toString(),
      fileName: "file.png",
      fileType: "image/png",
      body: Buffer.from("file content"),
    });

    expect(result).toBeRight();
    expect(result.value).toEqual({
      attachment: expect.objectContaining({
        link: "https://fake-storage.com/file.png",
      }),
    });
  });

  it("should call uploader with correct params", async () => {
    const seller = await makeUser({
      role: Role.fromString("seller"),
    });
    await inMemoryUsersRepository.create(seller);
    const body = Buffer.from("file content");

    await sut.execute({
      userId: seller.id.toString(),
      fileName: "file.png",
      fileType: "image/png",
      body,
    });

    expect(fakeUploader.uploads).toHaveLength(1);
    expect(fakeUploader.uploads[0]).toEqual({
      fileName: "file.png",
      fileType: "image/png",
      body,
    });
  });

  it("should persist the attachment with the uploaded url", async () => {
    const seller = await makeUser({
      role: Role.fromString("seller"),
    });
    await inMemoryUsersRepository.create(seller);

    const result = await sut.execute({
      userId: seller.id.toString(),
      fileName: "file.png",
      fileType: "image/png",
      body: Buffer.from("file content"),
    });

    expect(result).toBeRight();
    expect(inMemoryAttachmentRepository.items).toHaveLength(1);
    if (result.isRight()) {
      expect(inMemoryAttachmentRepository.items[0].link).toEqual(
        result.value.attachment.link,
      );
    }
  });

  it("should not be able to upload an attachment if user is not a seller", async () => {
    const client = await makeUser({
      role: Role.fromString("client"),
    });
    await inMemoryUsersRepository.create(client);

    const result = await sut.execute({
      userId: client.id.toString(),
      fileName: "file.png",
      fileType: "image/png",
      body: Buffer.from("file content"),
    });

    expect(result).toBeLeft();
    expect(result.value).toBeInstanceOf(UserNotAllowedError);
    expect(fakeUploader.uploads).toHaveLength(0);
    expect(inMemoryAttachmentRepository.items).toHaveLength(0);
  });

  it("should not be able to upload an attachment if user does not exist", async () => {
    const result = await sut.execute({
      userId: "non-existent-user-id",
      fileName: "file.png",
      fileType: "image/png",
      body: Buffer.from("file content"),
    });

    expect(result).toBeLeft();
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
    expect(fakeUploader.uploads).toHaveLength(0);
    expect(inMemoryAttachmentRepository.items).toHaveLength(0);
  });
});
