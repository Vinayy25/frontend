import { NextRequest, NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { getDb, type QuestionDoc } from "@/lib/db";

const ADMIN_EMAILS = ["vinaychandra166@gmail.com"];

async function requireAdmin(): Promise<boolean> {
  const { userId } = await auth();
  if (!userId) return false;
  const user = await currentUser();
  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress;
  if (!email) return false;
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

// GET: list questions (any signed-in user)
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

// POST: upsert questions (admin only)
export async function POST(req: NextRequest) {
  try {
    const isAdmin = await requireAdmin();
    if (!isAdmin)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const body = (await req.json()) as { questions: QuestionDoc[] };
    if (!Array.isArray(body.questions)) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const db = await getDb();
    const col = db.collection<QuestionDoc>("questions");
    const ops = body.questions.map((q) => ({
      updateOne: {
        filter: { number: q.number },
        update: {
          $set: {
            number: q.number,
            question: q.question,
            options: q.options,
            active: q.active !== false,
            updatedAt: new Date().toISOString(),
          },
        },
        upsert: true,
      },
    }));
    if (ops.length > 0) await col.bulkWrite(ops);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to upsert questions" },
      { status: 500 }
    );
  }
}
