import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getDb, type AssessmentRecord } from "@/lib/db";

// POST /api/assessments  -> create a new assessment record
// GET  /api/assessments  -> list current user's assessments (history)

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const profile = (body?.profile || {}) as AssessmentRecord["profile"];

    const record: AssessmentRecord = {
      userId,
      startedAt: new Date().toISOString(),
      completedAt: null,
      profile: {
        name: profile?.name || "",
        age: profile?.age ?? null,
        location: profile?.location ?? null,
        education_level: profile?.education_level ?? null,
      },
      initialAnswers: {},
      followupAnswers: {},
      finalDecision: null,
    };

    const db = await getDb();
    const res = await db.collection("assessments").insertOne(record);
    return NextResponse.json({ id: String(res.insertedId) });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to create assessment" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = await getDb();
    const list = await db
      .collection("assessments")
      .find({ userId })
      .sort({ startedAt: -1 })
      .project({ userId: 0 })
      .toArray();

    return NextResponse.json({ assessments: list });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to load assessments" },
      { status: 500 }
    );
  }
}
