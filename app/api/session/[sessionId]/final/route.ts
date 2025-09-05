import { NextRequest, NextResponse } from "next/server";
import { SessionStore } from "@/lib/session-store";
import { generateFinalDecision } from "@/lib/openai";
import { auth } from "@clerk/nextjs/server";
import { getDb, type QuestionDoc } from "@/lib/db";
import type { AnswerData } from "@/lib/api";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { userId } = await auth();
    const { sessionId } = await params;

    const sessionData = SessionStore.get(sessionId);
    if (!sessionData || !sessionData.initial_answers) {
      return NextResponse.json(
        { error: "Initial answers not found" },
        { status: 400 }
      );
    }

    if (!process.env.AI_GATEWAY_API_KEY) {
      return NextResponse.json(
        { error: "AI_GATEWAY_API_KEY is not set on the server" },
        { status: 500 }
      );
    }

    // Build complete string of all questions and answers with full context
    const db = await getDb();
    const list = await db
      .collection<QuestionDoc>("questions")
      .find({ $or: [{ active: true }, { active: { $exists: false } }] })
      .toArray();
    const numToQuestion = new Map<number, QuestionDoc>();
    for (const q of list) numToQuestion.set(q.number, q);
    let allQA = "All student answers:\n\nInitial answers:\n";

    // Add initial answers with full question text
    const initialAnswers = sessionData.initial_answers?.answers || {};
    for (const [qid, answerData] of Object.entries(
      initialAnswers as Record<string, AnswerData>
    )) {
      const value = answerData.value || "";

      try {
        const qNum = parseInt(qid.substring(1));
        const questionInfo = numToQuestion.get(qNum);

        if (questionInfo) {
          allQA += `Question ${qNum}: ${questionInfo.question}\n`;
          if (["A", "B", "C", "D"].includes(value as string)) {
            const opt = value as "A" | "B" | "C" | "D";
            const fullAnswer = questionInfo.options[opt];
            allQA += `Answer: ${value} - ${fullAnswer}\n\n`;
          } else {
            allQA += `Answer: ${value}\n\n`;
          }
        } else {
          allQA += `${qid}: ${value}\n\n`;
        }
      } catch {
        allQA += `${qid}: ${value}\n\n`;
      }
    }

    // Add followup answers if they exist
    if (sessionData.followup_answers) {
      allQA += "\nFollow-up answers:\n";
      const fuAnswers = sessionData.followup_answers.answers || {};
      for (const [qid, answerData] of Object.entries(
        fuAnswers as Record<string, AnswerData>
      )) {
        const value = answerData.value || "";
        allQA += `${qid}: ${value}\n`;
      }
    }

    const rawResponse = await generateFinalDecision(allQA);

    // Transform the response to match our expected format
    const response = {
      recommendation: rawResponse.recommendation || "Either/Undecided",
      confidence: rawResponse.confidence || 0.5,
      scores: rawResponse.scores || {
        medicine_score: 0.5,
        engineering_score: 0.5,
      },
      top_reasons: rawResponse.top_reasons || [
        "Unable to determine clear preference",
      ],
      analysis: {
        strengths: rawResponse.analysis?.strengths || [],
        weaknesses: rawResponse.analysis?.weaknesses || [],
        notable_answers: rawResponse.analysis?.notable_answers || [],
      },
      suggested_next_steps: rawResponse.suggested_next_steps || [
        "Consult with a career counselor",
      ],
      raw_inputs_summary:
        rawResponse.raw_inputs_summary || "Student responses analyzed",
      model_meta: rawResponse.model_meta || {
        model: "gpt-4o-mini",
        prompt_version: "v1",
      },
    };

    // Persist final decision if signed in
    if (userId) {
      try {
        const db = await getDb();
        await db.collection("assessments").updateOne(
          { userId, completedAt: null },
          {
            $set: {
              finalDecision: response,
              completedAt: new Date().toISOString(),
            },
          },
          { upsert: false }
        );
      } catch {}
    }

    return NextResponse.json(response);
  } catch (error) {
    console.error("Final decision error:", error);

    // Fallback response if OpenAI fails
    return NextResponse.json({
      recommendation: "Either/Undecided",
      confidence: 0.5,
      scores: { medicine_score: 0.5, engineering_score: 0.5 },
      top_reasons: ["Unable to analyze responses due to technical error"],
      analysis: {
        strengths: ["Completed the assessment"],
        weaknesses: ["Technical error prevented full analysis"],
        notable_answers: [],
      },
      suggested_next_steps: [
        "Please try again or consult with a career counselor",
      ],
      raw_inputs_summary: "Analysis failed due to technical error",
      model_meta: { model: "fallback", prompt_version: "v1" },
    });
  }
}
