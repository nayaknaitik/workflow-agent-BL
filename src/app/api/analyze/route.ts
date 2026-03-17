import { NextResponse } from "next/server";
import { classifyQuery, generateSmartResponse } from "@/lib/groq";
import { addStoredQuery, type Category } from "@/lib/store";

export const runtime = "nodejs";

type AnalyzeRequestBody = {
  query?: unknown;
};

type AnalyzeResponseBody = {
  category: Category;
  confidence: number;
  reply: string;
  needsHuman: boolean;
};

const DEFAULT_REPLY = "We are currently unable to process your request. Please try again or contact our support team for assistance.";

export async function POST(req: Request) {
  let body: AnalyzeRequestBody | null = null;
  try {
    body = (await req.json()) as AnalyzeRequestBody;
  } catch {
    body = null;
  }

  const query = typeof body?.query === "string" ? body.query.trim() : "";
  if (!query) {
    return NextResponse.json({ 
      category: "General Question", 
      confidence: 0.0,
      reply: DEFAULT_REPLY,
      needsHuman: true
    } satisfies AnalyzeResponseBody);
  }

  let classification = { category: "General Question" as Category, confidence: 0.35 };
  try {
    classification = await classifyQuery(query);
  } catch {
    classification = { category: "General Question", confidence: 0.35 };
  }

  const needsHuman = classification.confidence < 0.6;

  let reply: string;
  try {
    reply = await generateSmartResponse(query, classification.category);
  } catch {
    reply = DEFAULT_REPLY;
  }

  await addStoredQuery({ query, category: classification.category, confidence: classification.confidence, needsHuman });

  return NextResponse.json({
    category: classification.category,
    confidence: classification.confidence,
    reply,
    needsHuman
  } satisfies AnalyzeResponseBody);
}
