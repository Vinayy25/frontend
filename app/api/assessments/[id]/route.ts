import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getDb, type AssessmentRecord } from "@/lib/db";
import { ObjectId } from "mongodb";

// PATCH /api/assessments/:id -> update answers/finalDecision/progress

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();

    const update: Partial<AssessmentRecord> = {};
    if (body.initialAnswers) update.initialAnswers = body.initialAnswers;
    if (body.followupAnswers) update.followupAnswers = body.followupAnswers;
    if (body.finalDecision) {
      update.finalDecision = body.finalDecision;
      update.completedAt = new Date().toISOString();
    }

    const db = await getDb();
    const res = await db
      .collection("assessments")
      .updateOne({ _id: new ObjectId(id), userId }, { $set: update });

    if (!res.matchedCount) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json(
      { error: "Failed to update assessment" },
      { status: 500 }
    );
  }
}

// GET /api/assessments/:id -> fetch a single assessment for the current user
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const { id } = await params;
    const db = await getDb();
    const doc = await db
      .collection<AssessmentRecord>("assessments")
      .findOne({ _id: new ObjectId(id), userId });
    if (!doc) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    return NextResponse.json({ assessment: doc });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
