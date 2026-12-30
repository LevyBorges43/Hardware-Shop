import type {
  LlmChatRequest,
  LlmChatResponse,
  LlmProvider,
} from "#src/domain/ai-assistant/app/gateways/llm-provider.ts";

export class FakeLlmProvider implements LlmProvider {
  public calls: LlmChatRequest[] = [];
  private queue: Array<LlmChatResponse | Error> = [];

  enqueueResponse(response: LlmChatResponse) {
    this.queue.push(response);
  }

  enqueueError(error: Error) {
    this.queue.push(error);
  }

  async chat(request: LlmChatRequest): Promise<LlmChatResponse> {
    this.calls.push({
      ...request,
      messages: [...request.messages],
    });

    const next = this.queue.shift();
    if (!next) {
      return { content: "Resposta padrão do assistente.", toolCalls: [] };
    }

    if (next instanceof Error) {
      throw next;
    }

    return next;
  }
}
