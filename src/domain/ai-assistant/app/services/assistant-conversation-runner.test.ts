import { beforeEach, describe, expect, it } from "vitest";
import { AiProviderError } from "#src/core/errors/ai-provider-error.ts";
import { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import { FakeLlmProvider } from "#test/repo/fake-llm-provider.ts";
import { AiConfig } from "../../enterprise/entities/ai-config.ts";
import { ChatMessage } from "../../enterprise/entities/chat-message.ts";
import { AssistantToolExecutor } from "../tools/assistant-tool-executor.ts";
import { AssistantConversationRunner } from "./assistant-conversation-runner.ts";

let llmProvider: FakeLlmProvider;
let sut: AssistantConversationRunner;
let aiConfig: AiConfig;

describe("AssistantConversationRunner", () => {
  beforeEach(() => {
    llmProvider = new FakeLlmProvider();
    sut = new AssistantConversationRunner(
      llmProvider,
      new AssistantToolExecutor([]),
    );
    aiConfig = AiConfig.create({
      provider: "deepseek",
      baseUrl: "https://api.deepseek.com",
      model: "deepseek-chat",
      encryptedApiKey: "enc:sk-test",
      isActive: true,
      updatedById: new UniqueEntityId("admin-1"),
    });
  });

  it("should map chat history and return assistant reply", async () => {
    const sessionId = new UniqueEntityId("session-1");
    llmProvider.enqueueResponse({
      content: "  Recomendo 32GB DDR5.  ",
      toolCalls: [],
    });

    const result = await sut.run({
      aiConfig,
      apiKey: "sk-test",
      sessionId,
      userId: new UniqueEntityId("user-1"),
      history: [
        ChatMessage.create({
          sessionId,
          role: "USER",
          content: "Qual RAM escolher?",
        }),
      ],
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.replyContent).toBe("Recomendo 32GB DDR5.");
      expect(result.value.pendingAction).toBeNull();
      expect(llmProvider.calls[0].messages).toHaveLength(2);
      expect(llmProvider.calls[0].messages[0].role).toBe("system");
      expect(llmProvider.calls[0].messages[1]).toEqual({
        role: "user",
        content: "Qual RAM escolher?",
      });
    }
  });

  it("should return fallback message when provider returns empty content", async () => {
    const sessionId = new UniqueEntityId("session-1");
    llmProvider.enqueueResponse({
      content: "   ",
      toolCalls: [],
    });

    const result = await sut.run({
      aiConfig,
      apiKey: "sk-test",
      sessionId,
      userId: new UniqueEntityId("user-1"),
      history: [],
    });

    expect(result).toBeRight();
    if (result.isRight()) {
      expect(result.value.replyContent).toBe(
        "Não consegui concluir uma resposta completa agora. Pode reformular seu pedido?",
      );
    }
  });

  it("should wrap LLM provider failures into AiProviderError", async () => {
    const failingProvider = {
      async chat() {
        throw new Error("Upstream rate limit");
      },
    };
    sut = new AssistantConversationRunner(
      failingProvider,
      new AssistantToolExecutor([]),
    );

    const result = await sut.run({
      aiConfig,
      apiKey: "sk-test",
      sessionId: new UniqueEntityId("session-1"),
      userId: new UniqueEntityId("user-1"),
      history: [],
    });

    expect(result).toBeLeft();
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(AiProviderError);
      expect(result.value.message).toContain("Upstream rate limit");
    }
  });
});
