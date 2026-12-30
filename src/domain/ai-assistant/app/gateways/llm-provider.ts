export interface LlmToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface LlmToolCall {
  id: string;
  name: string;
  arguments: string;
}

export type LlmMessage =
  | {
      role: "system";
      content: string;
    }
  | {
      role: "user";
      content: string;
    }
  | {
      role: "assistant";
      content: string | null;
      toolCalls?: LlmToolCall[];
    }
  | {
      role: "tool";
      toolCallId: string;
      name: string;
      content: string;
    };

export interface LlmChatRequest {
  apiKey: string;
  baseUrl: string;
  model: string;
  messages: LlmMessage[];
  tools: LlmToolDefinition[];
}

export interface LlmChatResponse {
  content: string | null;
  toolCalls: LlmToolCall[];
}

export interface LlmProvider {
  chat(request: LlmChatRequest): Promise<LlmChatResponse>;
}
