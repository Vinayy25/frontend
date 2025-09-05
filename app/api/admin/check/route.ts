import { NextResponse } from "next/server";
import { auth, currentUser } from "@clerk/nextjs/server";

const ADMIN_EMAILS = ["vinaychandra166@gmail.com"];

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ isAdmin: false });

    // Fetch full user for reliable email
    const user = await currentUser();
    const email =
      user?.primaryEmailAddress?.emailAddress ||
      user?.emailAddresses?.[0]?.emailAddress;
    const isAdmin = !!email && ADMIN_EMAILS.includes(email.toLowerCase());

    return NextResponse.json({ isAdmin, email });
  } catch {
    return NextResponse.json({ isAdmin: false });
  }
}
