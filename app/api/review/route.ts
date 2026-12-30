import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";

const MAX_REQUEST_LENGTH = 4000;

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter(Boolean);
}

export async function POST(req: Request) {
  // 1. Safe JSON parsing
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  // 2. Server-side input validation
  const rawRequest =
    typeof (body as { request?: unknown })?.request === "string"
      ? (body as { request: string }).request.trim()
      : "";

  if (!rawRequest) {
    return NextResponse.json(
      { error: "Please enter a client request." },
      { status: 400 }
    );
  }

  if (rawRequest.length > MAX_REQUEST_LENGTH) {
    return NextResponse.json(
      { error: `Request must be ${MAX_REQUEST_LENGTH} characters or fewer.` },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server configuration error: missing API key." },
      { status: 500 }
    );
  }

  // 3. Call Gemini & normalize response
  try {
    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [
            {
              text: `Analyze this client project request and return strictly valid JSON with keys:
- "confirmed": string[] (requirements clearly stated)
- "unclear": string[] (ambiguous requirements needing clarification)
- "missing": string[] (important missing details like budget, timeline, scope)
- "questions": string[] (clear follow-up questions for the client)
- "brief": string (a clean, editable project brief summarizing the scope)

Client request:
"""
${rawRequest}
"""`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text?.trim() ?? "";
    if (!text) {
      return NextResponse.json(
        { error: "Empty response from AI. Please try again." },
        { status: 502 }
      );
    }

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: "Could not parse AI response. Please try again." },
        { status: 502 }
      );
    }

    // Normalize all fields so the UI never crashes on missing/bad types
    return NextResponse.json({
      confirmed: toStringArray(parsed.confirmed),
      unclear: toStringArray(parsed.unclear),
      missing: toStringArray(parsed.missing),
      questions: toStringArray(parsed.questions),
      brief: typeof parsed.brief === "string" ? parsed.brief.trim() : "",
    });
  } catch (err) {
    // 4. Clean error logging (no user text or API key logged)
    console.error(
      "Review API error:",
      err instanceof Error ? err.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Failed to review request. Please try again in a moment." },
      { status: 500 }
    );
  }
}