import { Resend } from "resend";
import nodemailer from "nodemailer";

export async function sendEmail({ to, subject, html }: { to: string[]; subject: string; html: string; }) {
  if (process.env.RESEND_API_KEY && process.env.RESEND_FROM) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({ from: process.env.RESEND_FROM!, to, subject, html });
    return { ok: true } as const;
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM;
  if (!host || !user || !pass || !from) throw new Error("Email backend not configured");

  const transporter = nodemailer.createTransport({ host, port, secure: false, auth: { user, pass } });
  await transporter.sendMail({ from, to, subject, html });
  return { ok: true } as const;
}