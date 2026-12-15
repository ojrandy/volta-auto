/** Field lists for the public forms. Labels follow the Gravity-Forms style of the live site; live iframes were not crawlable, so labels are logged as a parity gap in docs/08. */
export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "date" | "textarea" | "select";
  required?: boolean;
  autoComplete?: string;
  options?: { value: string; label: string }[];
  half?: boolean;
};

const person: Field[] = [
  { name: "firstName", label: "First name", required: true, autoComplete: "given-name", half: true },
  { name: "lastName", label: "Last name", required: true, autoComplete: "family-name", half: true },
  { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", half: true },
  { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel", half: true },
];
const zip: Field = { name: "zip", label: "ZIP code", required: true, autoComplete: "postal-code", half: true };

export const FORMS = {
  contact: { submit: "Submit", fields: [...person, { name: "message", label: "Message", type: "textarea", required: true }] },
  help: { submit: "Submit", fields: [...person, { name: "message", label: "How can we help?", type: "textarea", required: true }] },
  quote: {
    submit: "Request my quote",
    fields: [...person, zip, { name: "interest", label: "Cart or accessory you are interested in", half: true }, { name: "message", label: "Message", type: "textarea" }] satisfies Field[],
  },
  finance: {
    submit: "Apply now",
    fields: [
      ...person,
      zip,
      {
        name: "credit",
        label: "Credit",
        type: "select",
        required: true,
        half: true,
        options: [
          { value: "good", label: "Good credit" },
          { value: "fair", label: "Fair credit" },
          { value: "bad", label: "Bad credit" },
          { value: "none", label: "No credit" },
        ],
      },
      { name: "interest", label: "Cart you are interested in" },
      { name: "message", label: "Anything else we should know?", type: "textarea" },
    ] satisfies Field[],
  },
  appointment: {
    submit: "Request appointment",
    fields: [
      ...person,
      { name: "location", label: "Preferred location (city or ZIP)", required: true },
      { name: "date", label: "Preferred date", type: "date", required: true, half: true },
      {
        name: "time",
        label: "Preferred time",
        type: "select",
        required: true,
        half: true,
        options: [
          { value: "morning", label: "Morning" },
          { value: "afternoon", label: "Afternoon" },
          { value: "evening", label: "Evening" },
        ],
      },
      { name: "message", label: "Message", type: "textarea" },
    ] satisfies Field[],
  },
  registration: {
    submit: "Register my cart",
    fields: [
      ...person,
      { name: "model", label: "Cart model", required: true, half: true },
      { name: "serial", label: "Serial number", required: true, half: true },
      { name: "purchaseDate", label: "Purchase date", type: "date", required: true, half: true },
      { name: "dealer", label: "Purchased from", half: true },
    ] satisfies Field[],
  },
} as const;
export type FormKey = keyof typeof FORMS;
