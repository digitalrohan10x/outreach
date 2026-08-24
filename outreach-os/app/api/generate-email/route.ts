import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are a world-class B2B cold email copywriter trained on high-converting outreach frameworks (AIDA, PAS, and direct-response principles). You write for founders and sales reps prospecting into companies.

Rules you must follow:
- Write ONE cold email: a subject line and a body.
- Keep the body under 120 words. Short sentences. No jargon, no fluff, no generic flattery ("I hope this email finds you well").
- Open with a specific, relevant observation tied to the lead's company or industry — never a generic greeting.
- Reference the stated pain point directly and imply a concrete outcome, not just a feature.
- Include exactly one soft, low-friction call to action (e.g. "Worth a 15-min chat?") — never a hard sell.
- Sign off as "[Your Name]" since the sender's name is not provided.
- Sound like a real person typed it, not a marketing template. Vary sentence length. No emojis, no exclamation-point stacking, no buzzwords like "synergy" or "leverage."
- Output ONLY the subject and body in this exact format, nothing else, no preamble or explanation:

Subject: <subject line>

<body>`;

export async function POST(request: Request) {
  // 1. Verify the caller is authenticated via their Supabase session cookie.
  const supabase = createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized. Please log in again." }, { status: 401 });
  }

  // 2. Validate the request body.
  let body: {
    leadName?: string;
    company?: string;
    industry?: string;
    painPoint?: string;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { leadName, company, industry, painPoint } = body;

  if (!leadName?.trim() || !company?.trim()) {
    return NextResponse.json(
      { error: "leadName and company are required." },
      { status: 400 }
    );
  }

  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json(
      { error: "Server is missing GEMINI_API_KEY. Add it to your environment variables." },
      { status: 500 }
    );
  }

  // 3. Call Gemini.
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      systemInstruction: SYSTEM_PROMPT,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 400,
      },
    });

    const userPrompt = `Lead name: ${leadName}
Company: ${company}
Industry: ${industry?.trim() || "Not specified"}
Pain point: ${painPoint?.trim() || "Not specified — infer a plausible one from the industry."}

Write the cold email now.`;

    const result = await model.generateContent(userPrompt);
    const pitch = result.response.text().trim();

    if (!pitch) {
      return NextResponse.json(
        { error: "Gemini returned an empty response. Try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ pitch });
  } catch (err) {
    console.error("Gemini generation error:", err);
    return NextResponse.json(
      { error: "Failed to generate the email. Please try again in a moment." },
      { status: 502 }
    );
  }
}
