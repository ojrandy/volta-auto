export type FormState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "error"; message: string; fields?: Record<string, string>; values?: Record<string, string> };

export const idle: FormState = { status: "idle" };
