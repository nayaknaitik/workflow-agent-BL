import { CATEGORIES, type Category } from "@/lib/store";

type Classification = {
  category: Category;
  confidence: number;
};

const DEFAULT: Classification = { category: "General Question", confidence: 0.35 };

function clamp01(n: number) {
  if (!Number.isFinite(n)) return 0;
  if (n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

function normalizeCategory(value: unknown): Category {
  if (typeof value !== "string") return "General Question";
  const match = CATEGORIES.find((c) => c.toLowerCase() === value.toLowerCase());
  return match ?? "General Question";
}

function tryParseJsonObject(text: string): unknown | null {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

function coerceClassification(raw: unknown): Classification {
  if (!raw || typeof raw !== "object") return DEFAULT;
  const obj = raw as Record<string, unknown>;
  const category = normalizeCategory(obj.category);
  const confidence = clamp01(
    typeof obj.confidence === "number" ? obj.confidence : Number(obj.confidence),
  );
  return { category, confidence: Number.isFinite(confidence) ? confidence : DEFAULT.confidence };
}

export async function classifyQuery(query: string): Promise<Classification> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const prompt = [
    "Classify the customer query into exactly one of the categories below.",
    "",
    `Categories: ${CATEGORIES.join(", ")}`,
    "",
    "Return ONLY valid JSON with this exact shape:",
    '{ "category": "", "confidence": number }',
    "",
    `Query: ${query}`,
  ].join("\n");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      temperature: 0.2,
      max_tokens: 256,
      messages: [
        {
          role: "system",
          content:
            "You are a strict JSON-only classifier. Output only minified JSON, no prose.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Groq API error ${res.status}: ${text}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content ?? "";
  const parsed = typeof content === "string" ? tryParseJsonObject(content) : null;
  return coerceClassification(parsed);
}

const DEFAULT_REPLY = "We are currently unable to process your request. Please try again or contact our support team for assistance.";

export async function generateSmartResponse(query: string, category: string): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("Missing GROQ_API_KEY");
  }

  const prompt = [
    "You are a customer support assistant for Beastlife, a premium fitness and supplement brand.",
    "",
    "Your tone:",
    "- Professional and polite",
    "- Clear and helpful",
    "- Not overly casual or slangy",
    "- Not robotic",
    "",
    "Rules:",
    "- Respond ONLY in English",
    "- Keep responses concise (2–3 sentences max)",
    "- Provide clear guidance or next steps",
    "- Do NOT hallucinate policies, links, or false promises",
    "- If unsure, suggest contacting support",
    "",
    `Context:`,
    `Category: ${category}`,
    `User Query: ${query}`,
    "",
    "Generate a helpful support response.",
  ].join("\n");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "llama-3.1-8b-instant",
      temperature: 0.5,
      max_tokens: 256,
      messages: [
        {
          role: "system",
          content: "You are a professional customer support assistant. Respond in English only.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Groq API error ${res.status}: ${text}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content ?? "";
  return content.trim() || DEFAULT_REPLY;
}
