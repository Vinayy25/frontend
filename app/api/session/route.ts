import { NextRequest, NextResponse } from 'next/server';
import { SessionStore } from '@/lib/session-store';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { session_id } = body;

    if (!session_id) {
      return NextResponse.json(
        { error: 'session_id is required' },
        { status: 400 }
      );
    }

    // Create or update session
    SessionStore.put(session_id, { session_id });

    return NextResponse.json({
      ok: true,
      session_id
    });

  } catch (error) {
    console.error('Session creation error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
