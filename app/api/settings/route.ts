import { NextRequest, NextResponse } from 'next/server';
import { getSetting, setSetting } from '@/lib/database';

export async function GET() {
  try {
    const settings = {
      ai_provider: getSetting('ai_provider') || 'anthropic',
      anthropic_model: getSetting('anthropic_model') || 'claude-3-5-sonnet-20241022',
      openai_model: getSetting('openai_model') || 'gpt-4-turbo-preview',
    };
    return NextResponse.json({ settings });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const settings = await request.json();

    for (const [key, value] of Object.entries(settings)) {
      if (typeof value === 'string') {
        setSetting(key, value);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
