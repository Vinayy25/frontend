"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Progress from "@/components/assessment/Progress";
import QuestionCard from "@/components/assessment/QuestionCard";
import Controls from "@/components/assessment/Controls";
import type { Question, Likert } from "@/components/assessment/questions";
import { LoaderFour } from "@/components/ui/loader";
import {
  api,
  type FollowUpsResponse,
  type FinalDecisionResponse,
} from "@/lib/api";
import { SignedIn, SignedOut, SignInButton } from "@clerk/nextjs";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Progress as UiProgress } from "@/components/ui/progress";
import { CircularProgress } from "@heroui/react";

function StartAssessmentPage() {
  const searchParams = useSearchParams();
  const assessmentId = searchParams.get("assessmentId");
  const storageKey = assessmentId ? `wf_answers_${assessmentId}` : "wf_answers";
  const indexKey = assessmentId ? `wf_index_${assessmentId}` : "wf_index";
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<
    Record<string, Likert | string | null>
  >(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = sessionStorage.getItem(storageKey);
        if (raw) return JSON.parse(raw);
      } catch {}
    }
    return {};
  });
  const total = questions.length;

  // follow-up flow
  const [followups, setFollowups] = useState<FollowUpsResponse | null>(null);
  const [fuAnswers, setFuAnswers] = useState<Record<string, number | string>>(
    {}
  );
  const [finalResp, setFinalResp] = useState<FinalDecisionResponse | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);
  const [loadingPct, setLoadingPct] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const autoAdvanceTimerRef = useRef<number | null>(null);
  const [prepPct, setPrepPct] = useState(0);
  const [submitPct, setSubmitPct] = useState(0);

  const scheduleAutoNext = useCallback(() => {
    if (autoAdvanceTimerRef.current) {
      clearTimeout(autoAdvanceTimerRef.current);
    }
    autoAdvanceTimerRef.current = window.setTimeout(() => {
      setIndex((prev) => {
        if (prev >= Math.max(0, total - 1)) {
          setCompleted(true);
          return prev;
        }
        return prev + 1;
      });
    }, 300);
  }, [total]);

  useEffect(() => {
    return () => {
      if (autoAdvanceTimerRef.current)
        clearTimeout(autoAdvanceTimerRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(answers));
    } catch {}
    // Debounced DB persistence for in-progress answers
    if (!assessmentId) return;
    const payload: Record<
      string,
      { type: "likert" | "mcq" | "text" | "numeric"; value: string | number }
    > = {};
    Object.entries(answers).forEach(([k, v]) => {
      if (v === null) return;
      const type =
        typeof v === "number"
          ? v >= 1 && v <= 5
            ? "likert"
            : "numeric"
          : "mcq";
      payload[k] = { type, value: v as string | number };
    });
    const t = setTimeout(() => {
      api
        .updateAssessment(assessmentId, { initialAnswers: payload })
        .catch(() => {});
    }, 400);
    return () => clearTimeout(t);
  }, [answers, assessmentId, storageKey]);

  // persist index only after hydration to avoid clobbering stored value on first render
  useEffect(() => {
    if (!hydrated) return;
    try {
      sessionStorage.setItem(indexKey, String(index));
    } catch {}
  }, [index, indexKey, hydrated]);

  // Load questions from DB (via API) and prefill state from server/storage
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoadingPct(15);
        const data = await api.listQuestions();
        setLoadingPct(60);
        if (!active) return;
        const qs: Question[] = (data.questions || []).map((q) => ({
          id: `q${q.number}`,
          text: q.question,
          kind: "mcq",
          options: [q.options.A, q.options.B, q.options.C, q.options.D] as [
            string,
            string,
            string,
            string
          ],
        }));
        setQuestions(qs);
        setLoadingPct(85);
        // If an assessmentId is present, hydrate from server; else hydrate from storage
        if (assessmentId) {
          try {
            const res = await api.getAssessment(assessmentId);
            const serverAnswers = (res.assessment?.initialAnswers ||
              {}) as Record<string, { type: string; value: string | number }>;
            const merged: Record<string, Likert | string | null> = {};
            qs.forEach((qq) => {
              const v = serverAnswers[qq.id]?.value ?? null;
              if (typeof v === "number") {
                const clamped = Math.max(1, Math.min(5, v)) as Likert;
                merged[qq.id] = clamped;
              } else if (typeof v === "string") {
                merged[qq.id] = v;
              } else {
                merged[qq.id] = null;
              }
            });
            setAnswers(merged);
            // compute resume index
            const storedIdxStr = (() => {
              try {
                return sessionStorage.getItem(indexKey) || null;
              } catch {
                return null;
              }
            })();
            if (storedIdxStr !== null) {
              const storedIdx = Math.max(
                0,
                Math.min(qs.length - 1, Number(storedIdxStr))
              );
              setIndex(Number.isFinite(storedIdx) ? storedIdx : 0);
            } else {
              const firstUnanswered = qs.findIndex(
                (qq) => merged[qq.id] === null
              );
              setIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
            }
            setHydrated(true);
            // restore final if exists
            if (res.assessment?.finalDecision) {
              setFinalResp(
                res.assessment.finalDecision as FinalDecisionResponse
              );
            }
          } catch {}
        } else {
          setAnswers((prev) => {
            const merged: Record<string, Likert | string | null> = { ...prev };
            qs.forEach((qq) => {
              if (!(qq.id in merged)) merged[qq.id] = null;
            });
            return merged;
          });
          // restore local index
          try {
            const rawIdx = sessionStorage.getItem(indexKey);
            if (rawIdx)
              setIndex(Math.max(0, Math.min(qs.length - 1, Number(rawIdx))));
          } catch {}
          setHydrated(true);
        }
      } catch {
        setQuestions([]);
      } finally {
        setLoadingPct(100);
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [assessmentId, indexKey]);

  // removed unused helper

  // derived state and navigation handlers declared before effects
  const current = questions[index];
  const value = current ? answers[current.id] ?? null : null;
  const canPrev = index > 0;
  const canNext = value !== null;
  const isLast = index === total - 1;
  const [completed, setCompleted] = useState(false);

  const prev = useCallback(() => {
    if (index > 0) setIndex((i) => i - 1);
  }, [index]);
  const next = useCallback(() => {
    if (value === null) return;
    if (index === total - 1) {
      setCompleted(true);
    } else {
      setIndex((i) => i + 1);
    }
  }, [index, total, value]);

  // keyboard navigation
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
      const q = questions[index];
      if (q && q.kind === "mcq") {
        if (/^[1-4]$/.test(e.key)) {
          const optIdx = Number(e.key) - 1;
          const choice = q.options[optIdx];
          if (choice) {
            setAnswers((a) => ({ ...a, [q.id]: choice }));
            scheduleAutoNext();
          }
        }
      } else {
        if (/^[1-5]$/.test(e.key)) {
          const v = Number(e.key) as Likert;
          setAnswers((a) => ({ ...a, [q.id]: v }));
          scheduleAutoNext();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [index, questions, prev, next, scheduleAutoNext]);

  // derived completion percentage (not currently rendered)
  // const completionPct = useMemo(() => {
  //   const answered = Object.values(answers).filter((v) => v !== null).length;
  //   return Math.round((answered / total) * 100);
  // }, [answers, total]);

  // after base 5 completed, call backend to fetch followups
  useEffect(() => {
    if (!completed || followups) return;
    (async () => {
      setSubmitting(true);
      let prepTick: number | null = null;
      try {
        // show smooth progress while preparing
        setPrepPct(10);
        prepTick = window.setInterval(
          () => setPrepPct((p) => (p < 90 ? p + 5 : p)),
          300
        );
        // build answers payload
        const answersPayload = Object.fromEntries(
          Object.entries(answers).map(([k, v]) => {
            const type: "likert" | "mcq" | "text" | "numeric" =
              typeof v === "number"
                ? v >= 1 && v <= 5
                  ? "likert"
                  : "numeric"
                : "mcq";
            const value = (v ?? "") as string | number;
            return [k, { type, value }];
          })
        );
        const fu = await api.generateFollowups(answersPayload);
        setFollowups(fu);
        if (assessmentId) {
          await api.updateAssessment(assessmentId, {
            initialAnswers: answersPayload,
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setPrepPct(100);
        // small timeout so user sees completion
        setTimeout(() => setPrepPct(0), 500);
        setSubmitting(false);
        // clear progress tick
        if (prepTick) clearInterval(prepTick);
      }
    })();
  }, [completed, followups, answers, assessmentId]);

  if (loading || !current) {
    return (
      <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
        <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-10 text-center shadow-sm backdrop-blur">
          <div className="flex items-center justify-center">
            <LoaderFour text="Loading assessment…" />
          </div>
          <p className="mt-3 text-xs text-foreground/60">Fetching questions</p>
          <div className="mt-4">
            <UiProgress value={loadingPct} />
          </div>
        </div>
      </section>
    );
  }

  // show final if we have it
  if (finalResp) {
    return (
      <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
        <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-8 text-center shadow-sm backdrop-blur">
          <motion.h2
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold"
          >
            {finalResp.recommendation}
          </motion.h2>
          <p className="mt-2 text-foreground/80">
            Confidence: {(finalResp.confidence * 100).toFixed(0)}%
          </p>
          <div className="mt-4 text-sm text-left">
            <p className="font-medium">Top reasons</p>
            <ul className="list-disc pl-5">
              {finalResp.top_reasons?.map((r, i) => (
                <li key={`r-${i}`}>{r}</li>
              ))}
            </ul>
          </div>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/guide"
              className="rounded-full border border-foreground/15 px-5 py-2 text-sm text-foreground/80"
            >
              Take Another Assessment
            </Link>
            <Link
              href="/history"
              className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white"
            >
              View All Results
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // followups UI if present
  if (completed && followups) {
    const submitFollowups = async () => {
      setSubmitting(true);
      let submitTick: number | null = null;
      try {
        setSubmitPct(10);
        submitTick = window.setInterval(
          () => setSubmitPct((p) => (p < 90 ? p + 4 : p)),
          300
        );
        // build initial answers payload
        const initialAnswersPayload = Object.fromEntries(
          Object.entries(answers).map(([k, v]) => {
            const type: "likert" | "mcq" | "text" | "numeric" =
              typeof v === "number"
                ? v >= 1 && v <= 5
                  ? "likert"
                  : "numeric"
                : "mcq";
            const value = (v ?? "") as string | number;
            return [k, { type, value }];
          })
        );

        // build followup answers payload
        const followupAnswersPayload = Object.fromEntries(
          Object.entries(fuAnswers).map(([k, v]) => {
            const ft =
              followups.follow_ups.find((x) => x.id === k)?.type || "text";
            const type = (ft === "likert" || ft === "mcq" ? ft : "text") as
              | "likert"
              | "mcq"
              | "text";
            return [k, { type, value: v }];
          })
        );

        const final = await api.finalDecision(
          initialAnswersPayload,
          followupAnswersPayload
        );
        setFinalResp(final);
        if (assessmentId) {
          await api.updateAssessment(assessmentId, {
            followupAnswers: followupAnswersPayload as Record<
              string,
              {
                type: "likert" | "mcq" | "text" | "numeric";
                value: string | number;
              }
            >,
            finalDecision: final,
          });
        }
      } catch (e) {
        console.error(e);
      } finally {
        setSubmitPct(100);
        setTimeout(() => setSubmitPct(0), 500);
        setSubmitting(false);
        // clear progress tick
        if (submitTick) clearInterval(submitTick);
      }
    };

    return (
      <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
        <div className="relative rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-6 backdrop-blur shadow-sm">
          {submitting ? (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center rounded-2xl bg-background/80 backdrop-blur-sm p-6 text-center">
              <div className="flex items-center justify-center gap-3 text-sm text-foreground/70">
                <CircularProgress aria-label="Submitting" size="sm" />
                <motion.div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="h-2 w-2 rounded-full bg-foreground/40"
                      initial={{ opacity: 0.3, y: 0 }}
                      animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        delay: i * 0.15,
                      }}
                    />
                  ))}
                </motion.div>
              </div>
              <div className="mt-4 w-full">
                <UiProgress value={submitPct} />
                <p className="mt-2 text-xs text-foreground/60">
                  Analyzing responses and generating your result…
                </p>
              </div>
            </div>
          ) : null}
          <h3 className="text-lg font-medium flex items-center gap-2">
            A few clarifying questions
            {submitting ? (
              <CircularProgress aria-label="Loading" size="sm" />
            ) : null}
          </h3>
          <div className="mt-4 space-y-3">
            {followups.follow_ups.map((f) => (
              <div
                key={f.id}
                className="rounded-xl border border-foreground/10 p-3"
              >
                <div className="text-sm font-medium">{f.question}</div>
                {f.type === "likert" ? (
                  <div className="mt-2 flex gap-2">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        onClick={() =>
                          setFuAnswers((a) => ({ ...a, [f.id]: n }))
                        }
                        className={`rounded-md px-3 py-1 text-xs ${
                          fuAnswers[f.id] === n
                            ? "bg-gradient-to-br from-purple-600 to-sky-600 text-white"
                            : "border border-foreground/10"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                    {f.hint ? (
                      <div className="ml-2 text-xs text-foreground/60">
                        {f.hint}
                      </div>
                    ) : null}
                  </div>
                ) : f.type === "mcq" ? (
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {(f.options || []).map((opt, idx) => (
                      <button
                        key={`${f.id}-${idx}`}
                        onClick={() =>
                          setFuAnswers((a) => ({ ...a, [f.id]: String(opt) }))
                        }
                        className={`rounded-md px-3 py-2 text-xs text-left ${
                          fuAnswers[f.id] === String(opt)
                            ? "bg-gradient-to-br from-purple-600 to-sky-600 text-white"
                            : "border border-foreground/10"
                        }`}
                      >
                        {String(opt)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <input
                    className="mt-2 w-full rounded-md border border-foreground/10 bg-background px-3 py-2 text-sm"
                    placeholder="Type your answer"
                    value={String(fuAnswers[f.id] || "")}
                    onChange={(e) =>
                      setFuAnswers((a) => ({ ...a, [f.id]: e.target.value }))
                    }
                  />
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-end gap-3">
            {submitting ? (
              <CircularProgress aria-label="Submitting" size="sm" />
            ) : null}
            <button
              disabled={submitting}
              onClick={submitFollowups}
              className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white disabled:opacity-40"
            >
              {submitting ? "Submitting…" : "See my result"}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (completed && !followups) {
    return (
      <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
        <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-8 text-center shadow-sm backdrop-blur">
          <motion.h2
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-semibold"
          >
            Preparing your follow-up questions…
          </motion.h2>
          <div className="mt-3 flex items-center justify-center gap-3 text-sm text-foreground/70">
            <CircularProgress aria-label="Preparing" size="sm" />
            <motion.div
              className="flex gap-1"
              initial="start"
              animate="end"
              variants={{ start: {}, end: {} }}
            >
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-2 w-2 rounded-full bg-foreground/40"
                  initial={{ opacity: 0.3, y: 0 }}
                  animate={{ opacity: [0.3, 1, 0.3], y: [0, -4, 0] }}
                  transition={{
                    duration: 0.9,
                    repeat: Infinity,
                    delay: i * 0.15,
                  }}
                />
              ))}
            </motion.div>
          </div>
          <div className="mt-6">
            <UiProgress value={prepPct} />
            <p className="mt-2 text-xs text-foreground/60">
              Analyzing answers and crafting clarifying questions
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
      <SignedOut>
        <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-10 text-center shadow-sm backdrop-blur">
          <h2 className="text-2xl font-semibold">Please sign in to begin</h2>
          <p className="mt-2 text-sm text-foreground/70">
            Create a free account to start your personalized assessment.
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
        <Progress current={index} total={total} />
        <AnimatePresence mode="wait">
          <QuestionCard
            key={current.id}
            question={current}
            value={value}
            onChange={(v) => {
              setAnswers((a) => ({ ...a, [current.id]: v }));
              if (v !== null) scheduleAutoNext();
            }}
          />
        </AnimatePresence>
        <Controls
          canPrev={canPrev}
          canNext={canNext}
          onPrev={prev}
          onNext={next}
          isLast={isLast}
        />
        <p className="mt-4 text-center text-xs text-foreground/60">
          Tip: 1–4 to select, ← → to navigate.
        </p>
      </SignedIn>
    </section>
  );
}

export default function StartPage() {
  return (
    <Suspense
      fallback={
        <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
          <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-10 text-center shadow-sm backdrop-blur">
            <div className="flex items-center justify-center">
              <LoaderFour text="Loading…" />
            </div>
            <p className="mt-3 text-xs text-foreground/60">
              Preparing assessment
            </p>
          </div>
        </section>
      }
    >
      <StartAssessmentPage />
    </Suspense>
  );
}
