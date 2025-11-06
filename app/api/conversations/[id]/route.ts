import { NextRequest, NextResponse } from 'next/server';
import {
  getConversation,
  getMessages,
  updateConversationTitle,
} from '@/lib/database';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const conversation = getConversation(params.id);
    if (!conversation) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    const messages = getMessages(params.id);
    return NextResponse.json({ conversation, messages });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { title } = await request.json();
    if (!title) {
      return NextResponse.json({ error: 'title is required' }, { status: 400 });
    }

    updateConversationTitle(params.id, title);
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
