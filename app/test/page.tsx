"use client";

import { useState } from "react";
import {
  api,
  type FollowUpsResponse,
  type FinalDecisionResponse,
} from "@/lib/api";

// Removed unused function

export default function TestFlowPage() {
  const [log, setLog] = useState<string>("");
  const [followups, setFollowups] = useState<FollowUpsResponse | null>(null);
  const [fuAnswers, setFuAnswers] = useState<Record<string, string | number>>(
    {}
  );
  const [finalObj, setFinalObj] = useState<FinalDecisionResponse | null>(null);
  const [busy, setBusy] = useState(false);

  const append = (title: string, data: unknown) => {
    setLog((l) => l + `\n\n=== ${title} ===\n` + JSON.stringify(data, null, 2));
  };

  const simulateInitial = async () => {
    setBusy(true);
    setLog("");
    setFollowups(null);
    setFuAnswers({});
    setFinalObj(null);
    try {
      // Build 5 answers quickly: for demo, use realistic choices
      const answers: Record<
        string,
        { type: "likert" | "mcq" | "text" | "numeric"; value: number | string }
      > = {};
      const choices = ["A", "B", "C", "D"];
      for (let i = 1; i <= 5; i += 1) {
        const qid = `q${i}`;
        // Use different choices to create variety
        answers[qid] = { type: "mcq", value: choices[(i - 1) % 4] };
      }

      append("generateFollowups req", { answers });
      const fu = await api.generateFollowups(answers);
      append("generateFollowups res", fu);
      setFollowups(fu);
    } catch (e) {
      append("error", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const submitFollowups = async () => {
    if (!followups) return;
    setBusy(true);
    try {
      // Build initial answers (same as before)
      const initialAnswers: Record<
        string,
        { type: "likert" | "mcq" | "text" | "numeric"; value: number | string }
      > = {};
      const choices = ["A", "B", "C", "D"];
      for (let i = 1; i <= 5; i += 1) {
        const qid = `q${i}`;
        initialAnswers[qid] = { type: "mcq", value: choices[(i - 1) % 4] };
      }

      // Build followup answers
      const followupAnswers = Object.fromEntries(
        followups.follow_ups.map((f) => {
          const v =
            fuAnswers[f.id] ??
            (f.type === "likert"
              ? 3
              : Array.isArray(f.options)
              ? String(f.options[0])
              : "");
          return [f.id, { type: f.type, value: v }];
        })
      );

      append("finalDecision req", { initialAnswers, followupAnswers });
      const final = await api.finalDecision(initialAnswers, followupAnswers);
      append("finalDecision res", final);
      setFinalObj(final);
    } catch (e) {
      append("error", (e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="mx-auto max-w-3xl px-6 py-24">
      <h1 className="text-2xl font-semibold">API Test</h1>
      <p className="mt-2 text-sm text-foreground/80">
        Simplified API Test (No Sessions)
      </p>
      <div className="mt-4 flex gap-3">
        <button
          onClick={simulateInitial}
          disabled={busy}
          className="rounded-md bg-gradient-to-r from-purple-600 to-sky-600 px-4 py-2 text-white disabled:opacity-40"
        >
          {busy ? "Working…" : "1) Generate Followups"}
        </button>
        {followups ? (
          <button
            onClick={submitFollowups}
            disabled={busy}
            className="rounded-md bg-gradient-to-r from-purple-600 to-sky-600 px-4 py-2 text-white disabled:opacity-40"
          >
            {busy ? "Working…" : "2) Get Final Decision"}
          </button>
        ) : null}
      </div>

      {followups ? (
        <div className="mt-6 rounded-xl border border-foreground/10 p-4">
          <h2 className="font-medium">Follow-ups</h2>
          <div className="mt-3 space-y-3">
            {followups.follow_ups.map((f) => (
              <div
                key={f.id}
                className="rounded-md border border-foreground/10 p-3"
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
        </div>
      ) : null}

      {finalObj ? (
        <div className="mt-6 rounded-xl border border-foreground/10 p-4">
          <h2 className="font-medium">Final</h2>
          <pre className="mt-2 whitespace-pre-wrap break-words text-xs">
            {JSON.stringify(finalObj, null, 2)}
          </pre>
        </div>
      ) : null}

      <div className="mt-6 rounded-xl border border-foreground/10 p-4">
        <h2 className="font-medium">Raw Log</h2>
        <pre className="mt-2 whitespace-pre-wrap break-words text-xs">
          {log || "(No events yet)"}
        </pre>
      </div>
    </section>
  );
}
