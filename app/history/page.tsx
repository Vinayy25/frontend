"use client";

import { useEffect, useState } from "react";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import { api } from "@/lib/api";
import Link from "next/link";
import { motion } from "framer-motion";
import NavbarDemo from "@/components/site/NavbarDemo";

type HistoryItem = {
  _id: string;
  startedAt: string;
  completedAt?: string | null;
  profile: { name: string };
  finalDecision?: {
    recommendation: string;
    confidence: number;
    top_reasons?: string[];
  } | null;
};

export default function HistoryPage() {
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await api.listAssessments();
        if (!active) return;
        const normalized: HistoryItem[] = (res.assessments || []).map(
          (x: Record<string, unknown>) => {
            const profile = x?.profile as Record<string, unknown> | undefined;
            const finalDecision = x.finalDecision as
              | Record<string, unknown>
              | null
              | undefined;
            return {
              _id: String(x._id),
              startedAt: String(x.startedAt),
              completedAt: x.completedAt ? String(x.completedAt) : null,
              profile: { name: String(profile?.name || "") },
              finalDecision: finalDecision?.recommendation
                ? {
                    recommendation: String(finalDecision.recommendation),
                    confidence: Number(finalDecision.confidence) || 0,
                    top_reasons: Array.isArray(finalDecision.top_reasons)
                      ? (finalDecision.top_reasons as string[])
                      : undefined,
                  }
                : null,
            };
          }
        );
        setItems(normalized);
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <NavbarDemo />
      <section className="relative mx-auto max-w-4xl px-6 py-24 md:py-32">
        <SignedOut>
          <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-10 text-center shadow-sm backdrop-blur">
            <h2 className="text-2xl font-semibold">
              Please sign in to view history
            </h2>
            <div className="mt-6">
              <SignInButton mode="modal">
                <button className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white">
                  Sign in
                </button>
              </SignInButton>
            </div>
          </div>
        </SignedOut>

        <SignedIn>
          <motion.h1
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold"
          >
            Your Assessments
          </motion.h1>
          <p className="mt-2 text-sm text-foreground/70">
            Review past results and compare your journey over time.
          </p>

          <div className="mt-6 grid gap-4">
            {loading ? (
              <div className="rounded-xl border border-foreground/10 p-4 text-sm text-foreground/70">
                Loading…
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-xl border border-foreground/10 p-4 text-sm text-foreground/70">
                No assessments yet.{" "}
                <Link className="underline" href="/guide">
                  Start one
                </Link>
                .
              </div>
            ) : (
              items.map((it) => (
                <div
                  key={it._id}
                  className="rounded-xl border border-foreground/10 p-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">
                        {new Date(it.startedAt).toLocaleString()}
                      </p>
                      <p className="mt-1 text-xs text-foreground/60">
                        {it.completedAt ? "Completed" : "In progress"}
                      </p>
                    </div>
                    {it.finalDecision ? (
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {it.finalDecision.recommendation}
                        </p>
                        <p className="text-xs text-foreground/60">
                          Confidence:{" "}
                          {(it.finalDecision.confidence * 100).toFixed(0)}%
                        </p>
                      </div>
                    ) : null}
                  </div>
                  {it.finalDecision?.top_reasons?.length ? (
                    <ul className="mt-3 list-disc pl-5 text-xs text-foreground/80">
                      {it.finalDecision.top_reasons.slice(0, 3).map((r, i) => (
                        <li key={i}>{r}</li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </SignedIn>
      </section>
    </>
  );
}
