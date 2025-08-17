import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { sendEmail } from "@/Ai-Summarizer/lib/email";

const Body = z.object({
  to: z.array(z.string().email()).min(1),
  subject: z.string().default("Meeting Summary"),
  body: z.string().min(1)
});

export const runtime = "edge";

export async function POST(req: NextRequest) {
  try {
    const data = Body.parse(await req.json());

    const html = `
      <div style="font-family:system-ui,Segoe UI,Roboto,Arial,sans-serif;padding:16px;">
        <h2 style="margin:0 0 12px;">${escapeHtml(data.subject)}</h2>
        <div>${markdownishToHtml(data.body)}</div>
      </div>`;

    await sendEmail({ to: data.to, subject: data.subject, html });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: err.message ?? "Unexpected error" }, { status: 400 });
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]!));
}

function markdownishToHtml(s: string) {
  const esc = escapeHtml(s);
  const withBreaks = esc
    .split(/\n\n+/)
    .map(p => `<p>${p.replace(/\n/g, "<br/>")}</p>`)
    .join("\n");
  const listified = withBreaks
    .replace(/<p>[-*] (.*?)<br\/>/g, "<ul><li>$1</li>")
    .replace(/<p>[-*] (.*?)<\/p>/g, "<ul><li>$1</li></ul>")
    .replace(/(<\/ul>)\s*<ul>/g, "");
  return listified;
}