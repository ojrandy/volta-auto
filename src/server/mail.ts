import "server-only";
import { Resend } from "resend";

/** Plain-text notification to MAIL_TO. Branded templates wait for the client's samples (docs/08 question 2). Returns false instead of throwing. */
export async function notify(subject: string, text: string): Promise<boolean> {
  const { RESEND_API_KEY, MAIL_FROM, MAIL_TO } = process.env;
  if (!RESEND_API_KEY || !MAIL_FROM || !MAIL_TO) return false;
  try {
    const res = await new Resend(RESEND_API_KEY).emails.send({ from: MAIL_FROM, to: MAIL_TO.split(","), subject, text });
    return !res.error;
  } catch {
    return false;
  }
}
