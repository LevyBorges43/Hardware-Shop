import OpenAI from "openai";
import type {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from "openai/resources/chat/completions";
import type {
  LlmChatRequest,
  LlmChatResponse,
  LlmMessage,
  LlmProvider,
  LlmToolCall,
} from "#src/domain/ai-assistant/app/gateways/llm-provider.ts";

function toOpenAiMessage(message: LlmMessage): ChatCompletionMessageParam {
  if (message.role === "system") {
    return {
      role: "system",
      content: message.content,
    };
  }

  if (message.role === "user") {
    return {
      role: "user",
      content: message.content,
    };
  }

  if (message.role === "tool") {
    return {
      role: "tool",
      tool_call_id: message.toolCallId,
      content: message.content,
    };
  }

  if (message.toolCalls && message.toolCalls.length > 0) {
    return {
      role: "assistant",
      content: message.content,
      tool_calls: message.toolCalls.map((call) => ({
        id: call.id,
        type: "function" as const,
        function: {
          name: call.name,
          arguments: call.arguments,
        },
      })),
    };
  }

  return {
    role: "assistant",
    content: message.content ?? "",
  };
}

export class OpenAiCompatibleLlmProvider implements LlmProvider {
  async chat(request: LlmChatRequest): Promise<LlmChatResponse> {
    const client = new OpenAI({
      apiKey: request.apiKey,
      baseURL: request.baseUrl,
    });

    const tools: ChatCompletionTool[] = request.tools.map((tool) => ({
      type: "function",
      function: {
        name: tool.name,
        description: tool.description,
        parameters: tool.parameters,
      },
    }));

    const completion = await client.chat.completions.create({
      model: request.model,
      messages: request.messages.map(toOpenAiMessage),
      tools: tools.length > 0 ? tools : undefined,
      tool_choice: tools.length > 0 ? "auto" : undefined,
    });

    const choice = completion.choices[0];
    const message = choice?.message;

    const toolCalls: LlmToolCall[] = [];
    if (message?.tool_calls) {
      for (const call of message.tool_calls) {
        if (call.type === "function") {
          toolCalls.push({
            id: call.id,
            name: call.function.name,
            arguments: call.function.arguments,
          });
        }
      }
    }

    return {
      content: message?.content ?? null,
      toolCalls,
    };
  }
}
