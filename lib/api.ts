// Answer data types
export type AnswerData = {
  type: "likert" | "mcq" | "text" | "numeric";
  value: string | number;
};

export type QuestionOption = {
  [key: string]: string;
};

export type QuestionData = {
  number: number;
  question: string;
  options?: QuestionOption;
};

export type QuestionDoc = {
  number: number;
  question: string;
  options: { A: string; B: string; C: string; D: string };
  active?: boolean;
};

export type InitialAnswersPayload = {
  session_id: string;
  user_id: string | null;
  timestamp: string;
  version: "v1";
  answers: Record<string, AnswerData>;
  meta: {
    age: number | null;
    location: string | null;
    education_level: string | null;
  };
};

export type FollowUpsResponse = {
  follow_ups: Array<{
    id: string;
    question: string;
    type: "likert" | "mcq" | "text";
    options?: Array<string | number> | null;
    hint?: string | null;
  }>;
  explainability: string;
};

export type FollowUpAnswersPayload = {
  session_id: string;
  timestamp: string;
  answers: Record<
    string,
    { type: "likert" | "mcq" | "text"; value: number | string }
  >;
};

export type FinalDecisionResponse = {
  recommendation: "Medicine" | "Engineering" | "Either/Undecided";
  confidence: number;
  scores: { medicine_score: number; engineering_score: number };
  top_reasons: string[];
  analysis: {
    strengths: string[];
    weaknesses: string[];
    notable_answers: Array<{
      qid: string;
      text: string;
      why_it_matters: string;
    }>;
  };
  suggested_next_steps: string[];
  raw_inputs_summary: string;
  model_meta: { model: string; prompt_version: "v1" };
};

const BASE_URL = "/api";

async function http<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    ...opts,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${path} failed: ${res.status} ${text}`);
  }
  return (await res.json()) as T;
}

export const api = {
  generateFollowups: (answers: Record<string, AnswerData>) =>
    http<FollowUpsResponse>(`/followups`, {
      body: JSON.stringify({ answers }),
    }),
  finalDecision: (
    initialAnswers: Record<string, AnswerData>,
    followupAnswers?: Record<string, AnswerData>
  ) =>
    http<FinalDecisionResponse>(`/final`, {
      body: JSON.stringify({ initialAnswers, followupAnswers }),
    }),
  // assessments
  createAssessment: (profile: {
    name: string;
    age?: number | null;
    location?: string | null;
    education_level?: string | null;
  }) =>
    http<{ id: string }>(`/assessments`, {
      body: JSON.stringify({ profile }),
    }),
  listAssessments: () =>
    http<{ assessments: Array<Record<string, unknown>> }>(`/assessments`, {
      method: "GET",
    }),
  updateAssessment: (
    id: string,
    data: Partial<{
      initialAnswers: Record<string, AnswerData>;
      followupAnswers: Record<string, AnswerData>;
      finalDecision: FinalDecisionResponse;
    }>
  ) =>
    http<{ ok: true }>(`/assessments/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),
  // questions
  listQuestions: () =>
    fetch(`/api/questions/list`, { cache: "no-store" }).then((r) =>
      r.json()
    ) as Promise<{ questions: QuestionDoc[] }>,
  upsertQuestions: (questions: QuestionDoc[]) =>
    http<{ ok: true }>(`/questions`, { body: JSON.stringify({ questions }) }),
  getAssessment: (id: string) =>
    fetch(`/api/assessments/${id}`, { cache: "no-store" }).then((r) =>
      r.json()
    ) as Promise<{
      assessment: {
        _id?: string;
        userId: string;
        profile?: {
          name?: string;
          age?: number | null;
          location?: string | null;
          education_level?: string | null;
        };
        status?: string;
        initialAnswers?: Record<
          string,
          {
            type: "likert" | "mcq" | "text" | "numeric";
            value: string | number;
          }
        >;
        followupAnswers?: Record<
          string,
          {
            type: "likert" | "mcq" | "text" | "numeric";
            value: string | number;
          }
        >;
        finalDecision?: FinalDecisionResponse | null;
        createdAt?: string;
        updatedAt?: string;
      } | null;
    }>,
};
