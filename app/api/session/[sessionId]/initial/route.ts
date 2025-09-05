import { NextRequest, NextResponse } from "next/server";
import { SessionStore } from "@/lib/session-store";
import { auth } from "@clerk/nextjs/server";
import { getDb } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { sessionId } = await params;
    const body = await request.json();

    if (!SessionStore.exists(sessionId)) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Store initial answers
    SessionStore.put(sessionId, { initial_answers: body });

    // Persist to DB (append to the latest assessment for this user if exists)
    try {
      const db = await getDb();
      await db
        .collection("assessments")
        .updateOne(
          { userId, completedAt: null },
          { $set: { initialAnswers: body?.answers || {} } },
          { upsert: false }
        );
    } catch {}

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Initial answers submission error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
