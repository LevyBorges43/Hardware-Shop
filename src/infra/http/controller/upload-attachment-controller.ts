import type { FastifyReply, FastifyRequest } from "fastify";
import z from "zod";
import { makeUploadAttachmentUseCase } from "../factories/make-upload-attachment-use-case.ts";
import { AttachmentPresenter } from "../presenters/attachment-presenter.ts";
import { HttpErrorPresenter } from "../presenters/error/http-error-presenter.ts";

const ACCEPTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function uploadAttachmentController(
  req: FastifyRequest,
  reply: FastifyReply,
) {
  const idSchema = z.string().uuid();
  const userId = idSchema.parse(req.userId);

  try {
    const file = await req.file();

    if (!file) {
      return reply.status(400).send({
        message: "File is required.",
      });
    }

    if (!ACCEPTED_MIME_TYPES.has(file.mimetype)) {
      return reply.status(400).send({
        message: "Invalid file type.",
      });
    }

    const buffer = await file.toBuffer();
    const uploadAttachmentUseCase = makeUploadAttachmentUseCase();
    const result = await uploadAttachmentUseCase.execute({
      userId,
      fileName: file.filename,
      fileType: file.mimetype,
      body: buffer,
    });

    if (result.isLeft()) {
      return HttpErrorPresenter.toHTTP(result.value, reply);
    }

    return reply.status(201).send({
      attachment: AttachmentPresenter.toHTTP(result.value.attachment),
    });
  } catch {
    return reply.status(500).send({ message: "Internal server error" });
  }
}
