import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { tools, executeTool } from './tools';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIResponse {
  content: string;
  toolCalls?: any[];
  toolResults?: any[];
}

// Anthropic Provider
async function chatWithAnthropic(
  messages: ChatMessage[],
  model: string,
  stream: boolean = false
): Promise<AIResponse> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY not configured');
  }

  const anthropic = new Anthropic({ apiKey });

  // Convert messages format
  const systemMessage = messages.find((m) => m.role === 'system')?.content;
  const conversationMessages = messages
    .filter((m) => m.role !== 'system')
    .map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

  try {
    const response = await anthropic.messages.create({
      model: model,
      max_tokens: 4096,
      system: systemMessage,
      messages: conversationMessages,
      ...(tools.length > 0 ? { tools: tools as any } : {}),
    } as any);

    let content = '';
    const toolCalls: any[] = [];
    const toolResults: any[] = [];

    for (const block of response.content) {
      if (block.type === 'text') {
        content += block.text;
      } else if (block.type === 'tool_use') {
        const toolBlock = block as any; // Type assertion for tool use block
        toolCalls.push({
          id: toolBlock.id,
          name: toolBlock.name,
          input: toolBlock.input,
        });

        // Execute tool
        const result = await executeTool(toolBlock.name, toolBlock.input);
        toolResults.push({
          tool_use_id: toolBlock.id,
          content: result,
        });
      }
    }

    // If there were tool calls, make another request with the results
    if (toolCalls.length > 0) {
      const followUpMessages = [
        ...conversationMessages,
        {
          role: 'assistant' as const,
          content: response.content,
        },
        {
          role: 'user' as const,
          content: toolResults,
        },
      ];

      const followUpResponse = await anthropic.messages.create({
        model: model,
        max_tokens: 4096,
        system: systemMessage,
        messages: followUpMessages as any,
      });

      let followUpContent = '';
      for (const block of followUpResponse.content) {
        if (block.type === 'text') {
          followUpContent += block.text;
        }
      }

      return {
        content: followUpContent,
        toolCalls,
        toolResults,
      };
    }

    return { content, toolCalls, toolResults };
  } catch (error: any) {
    throw new Error(`Anthropic API error: ${error.message}`);
  }
}

// OpenAI Provider
async function chatWithOpenAI(
  messages: ChatMessage[],
  model: string,
  stream: boolean = false
): Promise<AIResponse> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  const openai = new OpenAI({ apiKey });

  // Convert tools to OpenAI format
  const openaiTools = tools.map((tool) => ({
    type: 'function' as const,
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.input_schema,
    },
  }));

  try {
    const response = await openai.chat.completions.create({
      model: model,
      messages: messages as any,
      tools: openaiTools,
      tool_choice: 'auto',
    });

    const message = response.choices[0].message;
    let content = message.content || '';
    const toolCalls: any[] = [];
    const toolResults: any[] = [];

    if (message.tool_calls && message.tool_calls.length > 0) {
      for (const toolCall of message.tool_calls) {
        toolCalls.push({
          id: toolCall.id,
          name: toolCall.function.name,
          input: JSON.parse(toolCall.function.arguments),
        });

        // Execute tool
        const result = await executeTool(
          toolCall.function.name,
          JSON.parse(toolCall.function.arguments)
        );
        toolResults.push({
          tool_call_id: toolCall.id,
          content: result,
        });
      }

      // Make follow-up request with tool results
      const followUpMessages = [
        ...messages,
        message,
        ...toolResults.map((result) => ({
          role: 'tool' as const,
          tool_call_id: result.tool_call_id,
          content: result.content,
        })),
      ];

      const followUpResponse = await openai.chat.completions.create({
        model: model,
        messages: followUpMessages as any,
      });

      content = followUpResponse.choices[0].message.content || '';
    }

    return { content, toolCalls, toolResults };
  } catch (error: any) {
    throw new Error(`OpenAI API error: ${error.message}`);
  }
}

// Main chat function that routes to the appropriate provider
export async function chat(
  messages: ChatMessage[],
  provider: string,
  model: string,
  stream: boolean = false
): Promise<AIResponse> {
  switch (provider) {
    case 'anthropic':
      return chatWithAnthropic(messages, model, stream);
    case 'openai':
      return chatWithOpenAI(messages, model, stream);
    default:
      throw new Error(`Unknown AI provider: ${provider}`);
  }
}
