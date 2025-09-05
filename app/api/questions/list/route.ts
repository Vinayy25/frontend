import { NextResponse } from "next/server";
import { getDb, type QuestionDoc } from "@/lib/db";

export async function GET() {
  try {
    const db = await getDb();
    const docs = await db
      .collection<QuestionDoc>("questions")
      .find({ active: { $ne: false } })
      .sort({ number: 1 })
      .project({})
      .toArray();
    return NextResponse.json({ questions: docs });
  } catch {
    return NextResponse.json(
      { error: "Failed to list questions" },
      { status: 500 }
    );
  }
}
