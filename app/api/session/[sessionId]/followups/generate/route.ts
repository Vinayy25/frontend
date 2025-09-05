import { NextRequest, NextResponse } from "next/server";
import { SessionStore } from "@/lib/session-store";
import { generateFollowups } from "@/lib/openai";
import type { AnswerData } from "@/lib/api";
import { getDb, type QuestionDoc } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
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

    // Load questions from DB and build map
    const db = await getDb();
    const list = await db
      .collection<QuestionDoc>("questions")
      .find({ $or: [{ active: true }, { active: { $exists: false } }] })
      .toArray();
    const numToQuestion = new Map<number, QuestionDoc>();
    for (const q of list) numToQuestion.set(q.number, q);

    // Build a simple string of questions and answers with full context
    const answers = sessionData.initial_answers?.answers || {};
    let qaString = "Student's answers:\n\n";

    for (const [qid, answerData] of Object.entries(
      answers as Record<string, AnswerData>
    )) {
      const value = answerData.value || "";

      try {
        const qNum = parseInt(qid.substring(1));
        const questionInfo = numToQuestion.get(qNum);

        if (questionInfo) {
          qaString += `Question ${qNum}: ${questionInfo.question}\n`;

          // If it's a multiple choice, show the full option text
          if (["A", "B", "C", "D"].includes(value as string)) {
            const opt = value as "A" | "B" | "C" | "D";
            const fullAnswer = questionInfo.options[opt];
            qaString += `Answer: ${value} - ${fullAnswer}\n\n`;
          } else {
            qaString += `Answer: ${value}\n\n`;
          }
        } else {
          qaString += `${qid}: ${value}\n\n`;
        }
      } catch {
        qaString += `${qid}: ${value}\n\n`;
      }
    }

    const rawResponse = await generateFollowups(qaString);

    // Transform the response to match our expected format
    const response = {
      follow_ups:
        rawResponse.questions?.map((q) => ({
          id: q.id,
          question: q.question,
          type: q.type,
          options: q.options,
          hint: q.hint || null,
        })) || [],
      explainability:
        rawResponse.explainability ||
        "Generated follow-up questions to clarify career preferences",
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Follow-up generation error:", error);

    // Fallback response if OpenAI fails
    return NextResponse.json({
      follow_ups: [
        {
          id: "f1",
          question:
            "Do you prefer working directly with people or with systems and technology?",
          type: "mcq",
          options: [
            "Working with people",
            "Working with systems",
            "Both equally",
            "Neither",
          ],
          hint: null,
        },
        {
          id: "f2",
          question:
            "How comfortable are you with long-term commitment to extensive education?",
          type: "likert",
          options: [1, 2, 3, 4, 5],
          hint: "1=Very uncomfortable, 5=Very comfortable",
        },
      ],
      explainability: "Fallback questions due to API error",
    });
  }
}
