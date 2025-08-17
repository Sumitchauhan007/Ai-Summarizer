import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { groq, MODEL, SYSTEM_PROMPT } from "@/Ai-Summarizer/lib/groq";

const Body = z.object({
  transcript: z.string().min(1, "Transcript is required"),
  instruction: z.string().default("")
});

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const json = await req.json();
    const { transcript, instruction } = Body.parse(json);

    const MAX_CHARS = 12000;
    const trimmed = transcript.length > MAX_CHARS ? transcript.slice(0, MAX_CHARS) + "\n[TRUNCATED]" : transcript;

    const userInstruction = instruction?.trim() || "Create a concise, structured summary with bullets and action items.";

    const completion = await groq.chat.completions.create({
      model: MODEL,
      temperature: 0.3,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: `Instruction: ${userInstruction}\n\nTranscript:\n${trimmed}` }
      ]
    });

    const summary = completion.choices?.[0]?.message?.content?.trim() || "(No content)";
    return NextResponse.json({ summary });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message ?? "Unexpected error" }, { status: 400 });
  }
}