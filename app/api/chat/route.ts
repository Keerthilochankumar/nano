import { model, modelID } from "@/ai/providers";
import { weatherTool, ragTool } from "@/ai/tools";
import { convertToModelMessages, stepCountIs, streamText, UIMessage } from "ai";
import { queryRAG, buildRAGContext, createRAGSystemPrompt } from "@/lib/rag";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export async function POST(req: Request) {
  const {
    messages,
    selectedModel,
    useRAG = false,
  }: { messages: UIMessage[]; selectedModel: modelID; useRAG?: boolean } = await req.json();

  let systemPrompt = "You are a helpful assistant.";
  
  // If RAG is enabled and we have messages, use the latest user message for RAG query
  if (useRAG && messages.length > 0) {
    try {
      const latestUserMessage = messages
        .filter(msg => msg.role === 'user')
        .pop();
      
      if (latestUserMessage && typeof latestUserMessage.content === 'string') {
        const ragResult = await queryRAG(latestUserMessage.content, 5);
        const { context } = buildRAGContext(ragResult);
        systemPrompt = createRAGSystemPrompt(context);
      }
    } catch (error) {
      console.error('RAG query failed:', error);
      // Continue with default system prompt if RAG fails
    }
  }

  const result = streamText({
    model: model.languageModel(selectedModel),
    system: systemPrompt,
    messages: convertToModelMessages(messages),
    stopWhen: stepCountIs(5), // enable multi-step agentic flow
    tools: {
      getWeather: weatherTool,
      searchKnowledge: ragTool,
    },
    experimental_telemetry: {
      isEnabled: false,
    },
  });

  return result.toUIMessageStreamResponse({
    sendReasoning: true,
    onError: (error) => {
      if (error instanceof Error) {
        if (error.message.includes("Rate limit")) {
          return "Rate limit exceeded. Please try again later.";
        }
      }
      console.error(error);
      return "An error occurred.";
    },
  });
}
