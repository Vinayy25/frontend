"use client";

import Link from "next/link";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";

export default function FinalCTA() {
  return (
    <section className="mx-auto max-w-4xl px-6 py-24 text-center">
      <h2 className="text-balance text-3xl font-semibold md:text-4xl">
        Ready to Chart Your Course?
      </h2>
      <p className="mt-3 text-foreground/80">
        Your future is too important to leave to chance. Invest in yourself and
        discover the career path that feels like it was made for you.
      </p>
      <div className="mt-8">
        <SignedIn>
          <Link
            href="/guide"
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-8 py-3 text-white shadow-lg shadow-purple-500/20 transition hover:from-purple-500 hover:to-sky-500"
          >
            Begin Your Journey
          </Link>
        </SignedIn>
        <SignedOut>
          <SignInButton mode="modal">
            <button className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-8 py-3 text-white shadow-lg shadow-purple-500/20 transition hover:from-purple-500 hover:to-sky-500">
              Begin Your Journey
            </button>
          </SignInButton>
        </SignedOut>
        <div className="mt-2 text-xs text-foreground/60">
          No payment required to start. Create your free account now.
        </div>
      </div>
    </section>
  );
}
