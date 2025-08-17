
import Groq from "groq-sdk";

export const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export const MODEL = "llama-3.3-8b-instant";

export const SYSTEM_PROMPT = `You are a precise meeting assistant. Follow the user's instruction. If the instruction is vague, default to:
- Provide a concise summary
- Bullet points with clear headings
- Extract action items with owners and due dates if present
- Keep facts only; avoid speculation
- Keep to ≤ 300 words unless user requests otherwise`;