export const PROJECT_TYPES = ["web", "mobile", "design", "other"] as const;
export const BUDGETS = ["<$1k", "$1–5k", "$5k+"] as const;
// shortcut: placeholder booking link; set to the real Cal.com/Calendly URL
export const BOOKING_URL = "https://cal.com/";

export type Field = "name" | "email" | "type" | "budget" | "message";
export type ContactState = {
  status: "idle" | "ok" | "error";
  errors: Partial<Record<Field, string>>;
  message?: string;
  values: Partial<Record<Field, string>>;
};
