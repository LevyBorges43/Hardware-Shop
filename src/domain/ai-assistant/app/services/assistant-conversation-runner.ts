import { type Either, left, right } from "#src/core/either.ts";
import { AiProviderError } from "#src/core/errors/ai-provider-error.ts";
import type { UniqueEntityId } from "#src/core/unique-entity-id.ts";
import type { AiConfig } from "../../enterprise/entities/ai-config.ts";
import type { ChatMessage } from "../../enterprise/entities/chat-message.ts";
import type { PendingAction } from "../../enterprise/entities/pending-action.ts";
import { PendingActionProposalAccumulator } from "../../enterprise/services/pending-action-proposal-accumulator.ts";
import type {
  LlmMessage,
  LlmProvider,
  LlmToolDefinition,
} from "../gateways/llm-provider.ts";
import {
  buildSystemPrompt,
  HARDWARE_ASSISTANT_TOOLS,
} from "../prompts/hardware-assistant-prompt.ts";
import type { AssistantToolExecutor } from "../tools/assistant-tool-executor.ts";

const DEFAULT_MAX_TOOL_ITERATIONS = 6;

export interface RunAssistantConversationInput {
  aiConfig: AiConfig;
  apiKey: string;
  sessionId: UniqueEntityId;
  userId: UniqueEntityId;
  history: ChatMessage[];
}

export interface AssistantConversationOutput {
  replyContent: string;
  pendingAction: PendingAction | null;
}

export type RunAssistantConversationResult = Either<
  AiProviderError,
  AssistantConversationOutput
>;

export class AssistantConversationRunner {
  private llmProvider: LlmProvider;
  private toolExecutor: AssistantToolExecutor;
  private toolDefinitions: LlmToolDefinition[];
  private maxToolIterations: number;

  constructor(
    llmProvider: LlmProvider,
    toolExecutor: AssistantToolExecutor,
    options?: {
      toolDefinitions?: LlmToolDefinition[];
      maxToolIterations?: number;
    },
  ) {
    this.llmProvider = llmProvider;
    this.toolExecutor = toolExecutor;
    this.toolDefinitions = options?.toolDefinitions ?? HARDWARE_ASSISTANT_TOOLS;
    this.maxToolIterations =
      options?.maxToolIterations ?? DEFAULT_MAX_TOOL_ITERATIONS;
  }

  async run({
    aiConfig,
    apiKey,
    sessionId,
    userId,
    history,
  }: RunAssistantConversationInput): Promise<RunAssistantConversationResult> {
    const llmMessages = this.buildLlmMessages(aiConfig.systemPrompt, history);
    const proposalAccumulator = new PendingActionProposalAccumulator();
    let replyContent = "";

    for (let iteration = 0; iteration < this.maxToolIterations; iteration++) {
      let response;
      try {
        response = await this.llmProvider.chat({
          apiKey,
          baseUrl: aiConfig.baseUrl,
          model: aiConfig.model,
          messages: llmMessages,
          tools: this.toolDefinitions,
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unexpected provider error.";
        return left(new AiProviderError(message));
      }

      if (!response.toolCalls || response.toolCalls.length === 0) {
        replyContent = (response.content ?? "").trim();
        break;
      }

      llmMessages.push({
        role: "assistant",
        content: response.content,
        toolCalls: response.toolCalls,
      });

      for (const toolCall of response.toolCalls) {
        const toolMessage = await this.toolExecutor.execute(toolCall, {
          userId: userId.toString(),
          proposalAccumulator,
        });
        llmMessages.push(toolMessage);
      }
    }

    const pendingAction = proposalAccumulator.buildPendingAction({
      sessionId,
      userId,
    });

    if (!replyContent) {
      replyContent = pendingAction
        ? `Preparei a ação "${pendingAction.summary}". Por favor, confirme para aplicá-la ao seu carrinho.`
        : "Não consegui concluir uma resposta completa agora. Pode reformular seu pedido?";
    }

    return right({
      replyContent,
      pendingAction,
    });
  }

  private buildLlmMessages(
    systemPrompt: string | null,
    history: ChatMessage[],
  ): LlmMessage[] {
    return [
      {
        role: "system",
        content: buildSystemPrompt(systemPrompt),
      },
      ...history.map((msg): LlmMessage => {
        if (msg.role === "USER") {
          return { role: "user", content: msg.content };
        }
        if (msg.role === "ASSISTANT") {
          return { role: "assistant", content: msg.content };
        }
        return { role: "system", content: msg.content };
      }),
    ];
  }
}
