import { generateText } from "ai";

// Types for OpenAI responses
export type FollowUpQuestion = {
  id: string;
  question: string;
  type: "likert" | "mcq" | "text";
  options?: string[] | number[];
  hint?: string;
};

export type FollowUpResponse = {
  questions: FollowUpQuestion[];
  explainability: string;
};

export type FinalAnalysis = {
  strengths: string[];
  weaknesses: string[];
  notable_answers: Array<{
    qid: string;
    text: string;
    why_it_matters: string;
  }>;
};

export type FinalDecisionData = {
  recommendation: "Medicine" | "Engineering" | "Either/Undecided";
  confidence: number;
  scores: {
    medicine_score: number;
    engineering_score: number;
  };
  top_reasons: string[];
  analysis: FinalAnalysis;
  suggested_next_steps: string[];
  raw_inputs_summary: string;
  model_meta: {
    model: string;
    prompt_version: string;
  };
};

// Utility function to clean and extract JSON from OpenAI responses
function cleanJsonResponse(content: string): string {
  // Remove markdown code blocks
  let cleaned = content.replace(/```json\s*/g, "").replace(/```\s*$/g, "");

  // Remove any leading/trailing whitespace
  cleaned = cleaned.trim();

  // If the content starts with text before JSON, try to find the JSON object
  const jsonStart = cleaned.indexOf("{");
  const jsonEnd = cleaned.lastIndexOf("}");

  if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
    cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
  }

  return cleaned;
}

// Retry utility with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error as Error;

      if (attempt === maxRetries) {
        break;
      }

      // Exponential backoff: 1s, 2s, 4s, etc.
      const delay = baseDelay * Math.pow(2, attempt);
      console.warn(
        `OpenAI API attempt ${attempt + 1}/${
          maxRetries + 1
        } failed, retrying in ${delay}ms:`,
        error instanceof Error ? error.message : String(error)
      );
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw new Error(
    `OpenAI API failed after ${maxRetries + 1} attempts. Last error: ${
      lastError?.message || String(lastError)
    }`
  );
}

function getModel(): string {
  // Use AI Gateway provider-prefixed model, e.g. "openai/gpt-4o-mini"
  const configured = (process.env.AI_MODEL || "").trim();
  return configured || "openai/gpt-4o-mini";
}

export async function generateFollowups(
  questionsAndAnswers: string
): Promise<FollowUpResponse> {
  return retryWithBackoff(
    async () => {
      const modelId = getModel();

      const prompt = `Based on these student answers, generate exactly 5 follow-up questions to help determine if they should pursue Medicine or Engineering.

Student's answers:
${questionsAndAnswers}

Generate exactly 5 questions that will help clarify their preference between Medicine vs Engineering. Return as JSON:
{
  "questions": [
    {"id": "f1", "question": "Your question here", "type": "mcq", "options": ["Option A", "Option B", "Option C", "Option D"]},
    {"id": "f2", "question": "Your question here", "type": "likert", "options": [1, 2, 3, 4, 5], "hint": "1=Strongly disagree, 5=Strongly agree"},
    ...
  ],
  "explainability": "Brief explanation of why these questions were chosen"
}

Make sure questions are relevant and help distinguish between Medicine vs Engineering preferences.`;

      const response = await generateText({
        model: modelId,
        prompt,
        system:
          "You are an expert career counselor. Generate follow-up questions in JSON format only. Do not include any markdown formatting, code blocks, or additional text. Return only valid JSON.",
      });

      const content = response.text;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      try {
        const cleanedContent = cleanJsonResponse(content);
        return JSON.parse(cleanedContent);
      } catch (error) {
        console.error("Failed to parse OpenAI response:", content);
        console.error("Cleaned content:", cleanJsonResponse(content));
        throw new Error(`Invalid JSON response from OpenAI: ${error}`);
      }
    },
    3,
    1000
  );
}

export async function generateFinalDecision(
  allQuestionsAndAnswers: string
): Promise<FinalDecisionData> {
  return retryWithBackoff(
    async () => {
      const modelId = getModel();

      const prompt = `Based on all these student answers, make a final recommendation between Medicine or Engineering.

${allQuestionsAndAnswers}

Analyze the student's responses and provide a recommendation. Be specific and deeply analytical. Avoid generic reasons. Reference concrete signals from their answers. Ensure each list is rich and informative.
Return strictly JSON, following this exact schema and minimum lengths:
{
  "recommendation": "Medicine" | "Engineering" ,
  "confidence": 0.85,
  "scores": {"medicine_score": 0.3, "engineering_score": 0.85},
  "top_reasons": [
    "Reason 1 grounded in their answers",
    "Reason 2 with specifics",
    "Reason 3 with specifics",
    "Reason 4 with specifics",
    "Reason 5 with specifics"
  ],
  "analysis": {
    "strengths": [
      "Strength 1 tied to a clear signal from answers",
      "Strength 2...",
      "Strength 3...",
      "Strength 4...",
      "Strength 5..."
    ],
    "weaknesses": [
      "Weakness 1 with rationale",
      "Weakness 2 with rationale",
      "Weakness 3 with rationale"
    ],
    "notable_answers": [
      {"qid": "q1", "text": "Their answer (verbatim or summarized)", "why_it_matters": "Clear, concise explanation"},
      {"qid": "q2", "text": "...", "why_it_matters": "..."},
      {"qid": "q3", "text": "...", "why_it_matters": "..."}
    ]
  },
  "suggested_next_steps": [
    "Concrete next step 1 (skills/courses/activities)",
    "Concrete next step 2 (timeline/resources)",
    "Concrete next step 3 (projects/portfolio)"
  ],
  "raw_inputs_summary": "Write a cohesive 120-200 word narrative summarizing the student's profile and how it leads to the recommendation.",
  "model_meta": {"model": "${
    process.env.OPENAI_MODEL || "gpt-4o-mini"
  }", "prompt_version": "v2"}
}

Hard constraints:
- Provide at least 5 top_reasons.
- Provide at least 5 strengths and 3 weaknesses.
- Provide at least 3 notable_answers referencing qid (e.g., "q7").
- raw_inputs_summary must be 120-200 words.
Base your recommendation on their interests, skills, and preferences shown in their answers.`;

      const response = await generateText({
        model: modelId,
        prompt,
        temperature: 0.2,
        maxOutputTokens: 1200,
        system:
          "You are an expert career counselor. Provide detailed, specific, and evidence-based analysis. Output JSON only, strictly matching the requested schema. No markdown, no extra text.",
      });

      const content = response.text;
      if (!content) {
        throw new Error("No response from OpenAI");
      }

      try {
        const cleanedContent = cleanJsonResponse(content);
        return JSON.parse(cleanedContent);
      } catch (error) {
        console.error("Failed to parse OpenAI response:", content);
        console.error("Cleaned content:", cleanJsonResponse(content));
        throw new Error(`Invalid JSON response from OpenAI: ${error}`);
      }
    },
    3,
    1000
  );
}
