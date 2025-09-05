import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";
import { getDb, type QuestionDoc } from "@/lib/db";

const ADMIN_EMAILS = ["vinaychandra166@gmail.com"];

export async function POST() {
  const { userId } = await auth();
  if (!userId)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const user = await currentUser();
  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress;
  if (!email || !ADMIN_EMAILS.includes(email.toLowerCase())) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    // JSON import removed. Keep endpoint for compatibility but no-op.
    return NextResponse.json({ ok: true, count: 0 });
  } catch {
    return NextResponse.json({ error: "Migration failed" }, { status: 500 });
  }
}
