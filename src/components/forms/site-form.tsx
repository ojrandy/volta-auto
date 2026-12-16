import { SubmissionForm } from "@/components/forms/submission-form";
import { FORMS, type FormKey } from "@/lib/form-defs";
import { submitAppointment, submitContact, submitFinance, submitQuote, submitRegistration } from "@/server/actions/forms";

const ACTIONS = { contact: submitContact, help: submitContact, quote: submitQuote, finance: submitFinance, appointment: submitAppointment, registration: submitRegistration };

/** Server wrapper: picks the field list and Server Action for a form key. */
export function SiteForm({ kind, defaults }: { kind: FormKey; defaults?: Record<string, string> }) {
  const def = FORMS[kind];
  return (
    <div className="relative mt-8">
      <p className="mb-4 text-sm">&quot;*&quot; indicates required fields</p>
      <SubmissionForm id={`form-${kind}`} action={ACTIONS[kind]} fields={def.fields} submit={def.submit} defaults={defaults} />
    </div>
  );
}

/** Content-page slug → form. Pages not listed here render text only. */
export const FORM_BY_SLUG: Record<string, FormKey> = {
  "contact-us": "contact",
  help: "help",
  financing: "finance",
  "request-appointment": "appointment",
  "product-registration": "registration",
};
