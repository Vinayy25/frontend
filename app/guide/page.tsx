"use client";

import { SignedIn, SignedOut, SignInButton, useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import Link from "next/link";
import { motion } from "framer-motion";

export default function GuidePage() {
  const { user } = useUser();
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState<string>("");
  const [location, setLocation] = useState("");
  const [education, setEducation] = useState("");

  useEffect(() => {
    // Prefill name from Clerk profile (e.g., Google OAuth) once, if empty
    if (!name && user) {
      const derived =
        user.fullName?.trim() ||
        [user.firstName, user.lastName].filter(Boolean).join(" ") ||
        user.username ||
        user.primaryEmailAddress?.emailAddress?.split("@")[0] ||
        "";
      if (derived) setName(derived);
    }
  }, [user, name]);

  async function start() {
    try {
      setSubmitting(true);
      const res = await api.createAssessment({
        name: name.trim(),
        age: age ? Number(age) : null,
        location: location.trim() || null,
        education_level: education.trim() || null,
      });
      const id = res.id || "";
      window.location.href = id ? `/start?assessmentId=${id}` : "/start";
    } finally {
      setSubmitting(false);
    }
  }
  return (
    <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
      <SignedOut>
        <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-10 text-center shadow-sm backdrop-blur">
          <h2 className="text-2xl font-semibold">Please sign in to continue</h2>
          <p className="mt-2 text-sm text-foreground/70">
            Create a free account to view the assessment guide.
          </p>
          <div className="mt-6">
            <SignInButton mode="modal">
              <button className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white">
                Sign in / Create account
              </button>
            </SignInButton>
          </div>
        </div>
      </SignedOut>

      <SignedIn>
        <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-8 shadow-sm backdrop-blur">
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold"
          >
            Before You Begin
          </motion.h1>
          <p className="mt-3 text-foreground/80">
            This short, adaptive assessment helps us understand your
            preferences, work style, and motivations so we can match you to
            rewarding career paths.
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-foreground/10 p-4">
              <p className="text-sm font-medium">What it covers</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-foreground/80">
                <li>Foundational choices and thinking style</li>
                <li>Preferences for people vs. systems work</li>
                <li>Risk tolerance and learning approach</li>
                <li>Adaptive follow‑ups to clarify your fit</li>
              </ul>
            </div>
            <div className="rounded-xl border border-foreground/10 p-4">
              <p className="text-sm font-medium">How to get the best result</p>
              <ul className="mt-2 list-disc pl-5 text-sm text-foreground/80">
                <li>Answer honestly—there are no right or wrong answers</li>
                <li>Go with your first instinct; don’t overthink</li>
                <li>Find a quiet moment (about 5–7 minutes)</li>
                <li>Use your own device for consistency</li>
              </ul>
            </div>
          </div>

          <div className="mt-6 rounded-xl border border-foreground/10 p-4">
            <p className="text-sm font-medium">Your privacy</p>
            <p className="mt-2 text-sm text-foreground/80">
              Your responses are used to generate your personalized guidance. We
              don’t sell your data.
            </p>
          </div>

          <div className="mt-8 grid gap-4 rounded-xl border border-foreground/10 p-4">
            <p className="text-sm font-medium">Your quick profile</p>
            <div className="grid gap-3 md:grid-cols-2">
              <input
                className="rounded-md border border-foreground/10 bg-background px-3 py-2 text-sm"
                placeholder="Your name (required)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <input
                className="rounded-md border border-foreground/10 bg-background px-3 py-2 text-sm"
                placeholder="Age (optional)"
                inputMode="numeric"
                value={age}
                onChange={(e) => setAge(e.target.value)}
              />
              <input
                className="rounded-md border border-foreground/10 bg-background px-3 py-2 text-sm"
                placeholder="Location (optional)"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
              <input
                className="rounded-md border border-foreground/10 bg-background px-3 py-2 text-sm"
                placeholder="Education level (optional)"
                value={education}
                onChange={(e) => setEducation(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between">
            <Link
              href="/"
              className="rounded-full border border-foreground/15 px-5 py-2 text-sm text-foreground/80"
            >
              Back
            </Link>
            <button
              onClick={start}
              disabled={!name.trim() || submitting}
              className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white disabled:opacity-40"
            >
              {submitting ? "Starting…" : "I’m ready—let’s begin"}
            </button>
          </div>
        </div>
      </SignedIn>
    </section>
  );
}
