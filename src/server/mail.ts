import "server-only";
import { Resend } from "resend";

/** One plain-text email. Returns false instead of throwing; provider errors are never surfaced. Branded templates wait for the client's samples (docs/08 question 2). */
async function send(to: string[], subject: string, text: string, replyTo?: string): Promise<boolean> {
  const { RESEND_API_KEY, MAIL_FROM } = process.env;
  if (!RESEND_API_KEY || !MAIL_FROM || to.length === 0) return false;
  try {
    const res = await new Resend(RESEND_API_KEY).emails.send({ from: MAIL_FROM, to, subject, text, ...(replyTo ? { replyTo } : {}) });
    return !res.error;
  } catch {
    return false;
  }
}

/** Notification to MAIL_TO; the sender's address becomes Reply-To so staff can answer directly. */
export async function notify(subject: string, text: string, replyTo?: string): Promise<boolean> {
  const to = (process.env.MAIL_TO ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return send(to, subject, text, replyTo);
}

/** Confirmation to the person who submitted. Best effort. */
export const confirm = (to: string, subject: string, text: string) => send([to], subject, text);
