import { NextRequest, NextResponse } from 'next/server';
import { chat } from '@/lib/ai-provider';
import { createMessage, getMessages, getSetting } from '@/lib/database';

export async function POST(request: NextRequest) {
  try {
    const { conversation_id, message } = await request.json();

    if (!conversation_id || !message) {
      return NextResponse.json(
        { error: 'conversation_id and message are required' },
        { status: 400 }
      );
    }

    // Save user message
    createMessage(conversation_id, 'user', message);

    // Get conversation history
    const messages = getMessages(conversation_id);
    const chatMessages = messages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Get AI settings
    const provider = getSetting('ai_provider') || 'anthropic';
    const model =
      provider === 'anthropic'
        ? getSetting('anthropic_model') || 'claude-3-5-sonnet-20241022'
        : getSetting('openai_model') || 'gpt-4-turbo-preview';

    // Get AI response
    const response = await chat(chatMessages, provider, model);

    // Save assistant message
    const assistantMessage = createMessage(
      conversation_id,
      'assistant',
      response.content,
      response.toolCalls,
      response.toolResults
    );

    return NextResponse.json({
      message: {
        id: assistantMessage.id,
        content: response.content,
        tool_calls: response.toolCalls,
        tool_results: response.toolResults,
      },
    });
  } catch (error: any) {
    console.error('Chat error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
