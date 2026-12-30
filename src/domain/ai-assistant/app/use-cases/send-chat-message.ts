import { type Either, left, right } from "#src/core/either.ts";
import type { AiNotConfiguredError } from "#src/core/errors/ai-not-configured-error.ts";
import type { AiProviderError } from "#src/core/errors/ai-provider-error.ts";
import { ForbiddenError } from "#src/core/errors/forbidden-error.ts";
import { ResourceNotFoundError } from "#src/core/errors/resource-not-found-error.ts";
import { ChatMessage } from "../../enterprise/entities/chat-message.ts";
import type { PendingAction } from "../../enterprise/entities/pending-action.ts";
import type { ChatMessageRepository } from "../repo/chat-message-repository.ts";
import type { ChatSessionRepository } from "../repo/chat-session-repository.ts";
import type { PendingActionRepository } from "../repo/pending-action-repository.ts";
import type { AiConfigResolver } from "../services/ai-config-resolver.ts";
import type { AssistantConversationRunner } from "../services/assistant-conversation-runner.ts";

const HISTORY_LIMIT = 20;

export interface SendChatMessageUseCaseRequest {
  sessionId: string;
  userId: string;
  content: string;
}

export type SendChatMessageUseCaseResponse = Either<
  | ResourceNotFoundError
  | ForbiddenError
  | AiNotConfiguredError
  | AiProviderError,
  {
    message: ChatMessage;
    pendingAction: PendingAction | null;
  }
>;

export class SendChatMessageUseCase {
  private chatSessionRepository: ChatSessionRepository;
  private chatMessageRepository: ChatMessageRepository;
  private pendingActionRepository: PendingActionRepository;
  private aiConfigResolver: AiConfigResolver;
  private conversationRunner: AssistantConversationRunner;

  constructor(
    chatSessionRepository: ChatSessionRepository,
    chatMessageRepository: ChatMessageRepository,
    pendingActionRepository: PendingActionRepository,
    aiConfigResolver: AiConfigResolver,
    conversationRunner: AssistantConversationRunner,
  ) {
    this.chatSessionRepository = chatSessionRepository;
    this.chatMessageRepository = chatMessageRepository;
    this.pendingActionRepository = pendingActionRepository;
    this.aiConfigResolver = aiConfigResolver;
    this.conversationRunner = conversationRunner;
  }

  async execute({
    sessionId,
    userId,
    content,
  }: SendChatMessageUseCaseRequest): Promise<SendChatMessageUseCaseResponse> {
    const session = await this.chatSessionRepository.findById(sessionId);

    if (!session) {
      return left(new ResourceNotFoundError());
    }

    if (session.userId.toString() !== userId) {
      return left(new ForbiddenError());
    }

    const resolvedConfig = await this.aiConfigResolver.resolveActive();

    if (resolvedConfig.isLeft()) {
      return left(resolvedConfig.value);
    }

    const trimmedContent = content.trim();

    const userMessage = ChatMessage.create({
      sessionId: session.id,
      role: "USER",
      content: trimmedContent,
    });
    await this.chatMessageRepository.create(userMessage);
    session.registerMessageActivity(trimmedContent);

    const history = await this.chatMessageRepository.findRecentBySessionId(
      sessionId,
      HISTORY_LIMIT,
    );

    const completionResult = await this.conversationRunner.run({
      aiConfig: resolvedConfig.value.config,
      apiKey: resolvedConfig.value.apiKey,
      sessionId: session.id,
      userId: session.userId,
      history,
    });

    if (completionResult.isLeft()) {
      return left(completionResult.value);
    }

    const { replyContent, pendingAction } = completionResult.value;

    if (pendingAction) {
      await this.pendingActionRepository.create(pendingAction);
    }

    const assistantMessage = ChatMessage.create({
      sessionId: session.id,
      role: "ASSISTANT",
      content: replyContent,
    });
    await this.chatMessageRepository.create(assistantMessage);
    await this.chatSessionRepository.save(session);

    return right({
      message: assistantMessage,
      pendingAction,
    });
  }
}
