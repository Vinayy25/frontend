"use client";

import { useEffect, useState } from "react";
import { SignedIn, SignedOut, SignInButton, useUser } from "@clerk/nextjs";
import { Progress as UiProgress } from "@/components/ui/progress";

type QDoc = {
  number: number;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  active?: boolean;
};

export default function AdminPage() {
  useUser();
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [checked, setChecked] = useState<boolean>(false);

  const [list, setList] = useState<QDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/check", { cache: "no-store" });
        const data = await res.json();
        if (!cancelled) setIsAdmin(!!data.isAdmin);
      } finally {
        if (!cancelled) setChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/questions", { cache: "no-store" });
        const data = await res.json();
        if (!active) return;
        setList((data.questions || []) as QDoc[]);
      } finally {
        setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: list }),
      });
      if (!res.ok) throw new Error("save failed");
    } finally {
      setSaving(false);
    }
  };

  // removed migrate-from-JSON support

  if (!checked) {
    return (
      <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
        <div className="rounded-2xl border border-foreground/10 p-10 text-center text-sm text-foreground/70">
          Checking access…
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="relative mx-auto max-w-3xl px-6 py-24 md:py-32">
        <SignedOut>
          <div className="rounded-2xl border border-foreground/10 bg-gradient-to-b from-background/60 to-background/30 p-10 text-center shadow-sm backdrop-blur">
            <h2 className="text-2xl font-semibold">Admin Sign In Required</h2>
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
          <div className="rounded-2xl border border-foreground/10 p-10 text-center text-sm text-foreground/70">
            Your account is not authorized for admin.
          </div>
        </SignedIn>
      </section>
    );
  }

  return (
    <section className="relative mx-auto max-w-5xl px-6 py-24 md:py-32">
      <h1 className="text-3xl font-semibold">Admin: Questions</h1>
      <p className="mt-2 text-sm text-foreground/70">
        Create and manage assessment questions.
      </p>

      <div className="mt-6 overflow-x-auto rounded-xl border border-foreground/10">
        {(loading || importing || saving) && (
          <div className="p-3">
            <UiProgress value={importing ? 60 : saving ? 40 : 20} />
          </div>
        )}
        <table className="w-full text-left text-sm">
          <thead className="bg-foreground/5">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Question</th>
              <th className="p-3">A</th>
              <th className="p-3">B</th>
              <th className="p-3">C</th>
              <th className="p-3">D</th>
              <th className="p-3">Active</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td className="p-3" colSpan={7}>
                  Loading…
                </td>
              </tr>
            ) : (
              (list || []).map((q, idx) => (
                <tr key={q.number} className="border-t border-foreground/10">
                  <td className="p-3 w-12">
                    <input
                      className="w-16 rounded border border-foreground/15 bg-background px-2 py-1"
                      type="number"
                      value={q.number}
                      onChange={(e) => {
                        const n = Number(e.target.value) || 0;
                        setList((arr) =>
                          arr.map((it, i) =>
                            i === idx ? { ...it, number: n } : it
                          )
                        );
                      }}
                    />
                  </td>
                  <td className="p-3 min-w-[320px]">
                    <textarea
                      className="h-20 w-full rounded border border-foreground/15 bg-background px-2 py-1"
                      value={q.question}
                      onChange={(e) =>
                        setList((arr) =>
                          arr.map((it, i) =>
                            i === idx ? { ...it, question: e.target.value } : it
                          )
                        )
                      }
                    />
                  </td>
                  {(["A", "B", "C", "D"] as const).map((k) => (
                    <td key={k} className="p-3 min-w-[220px]">
                      <textarea
                        className="h-20 w-full rounded border border-foreground/15 bg-background px-2 py-1"
                        value={q.options[k] || ""}
                        onChange={(e) =>
                          setList((arr) =>
                            arr.map((it, i) => {
                              if (i !== idx) return it;
                              const next: QDoc = {
                                ...it,
                                options: {
                                  ...it.options,
                                  [k]: e.target.value,
                                } as QDoc["options"],
                              };
                              return next;
                            })
                          )
                        }
                      />
                    </td>
                  ))}
                  <td className="p-3">
                    <input
                      type="checkbox"
                      checked={q.active !== false}
                      onChange={(e) =>
                        setList((arr) =>
                          arr.map((it, i) =>
                            i === idx ? { ...it, active: e.target.checked } : it
                          )
                        )
                      }
                    />
                  </td>
                  <td className="p-3">
                    <button
                      onClick={() =>
                        setList((arr) => arr.filter((_, i) => i !== idx))
                      }
                      className="rounded-full border border-foreground/15 px-3 py-1 text-xs"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-6 flex gap-3">
        <button
          disabled={saving}
          onClick={() =>
            setList((arr) => [
              ...arr,
              {
                number: (arr.at(-1)?.number || 0) + 1,
                question: "",
                options: { A: "", B: "", C: "", D: "" },
                active: true,
              },
            ])
          }
          className="rounded-full border border-foreground/15 px-5 py-2 text-sm"
        >
          Add Row
        </button>
        {/* Import from JSON removed */}
        <button
          disabled={saving}
          onClick={save}
          className="rounded-full bg-gradient-to-r from-purple-600 to-sky-600 px-6 py-2 text-sm text-white disabled:opacity-40"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </section>
  );
}
