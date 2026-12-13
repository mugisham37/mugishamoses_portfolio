"use server";

import { BUDGETS, PROJECT_TYPES, type ContactState } from "@/content/contact";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Validates on the server (the trust boundary) and forwards via Resend when configured. */
export async function sendMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  const get = (k: string) => String(form.get(k) ?? "").trim();
  const values = { name: get("name"), email: get("email"), type: get("type"), budget: get("budget"), message: get("message") };

  // honeypot: bots fill every field; pretend success so they don't retry
  if (get("company")) return { status: "ok", errors: {}, values: {} };

  const errors: ContactState["errors"] = {};
  if (!values.name || values.name.length > 80) errors.name = "Tell me your name (max 80 characters).";
  if (!EMAIL.test(values.email) || values.email.length > 160) errors.email = "That email doesn't look right.";
  if (!(PROJECT_TYPES as readonly string[]).includes(values.type)) errors.type = "Pick a project type.";
  if (values.budget && !(BUDGETS as readonly string[]).includes(values.budget)) errors.budget = "Pick a budget.";
  if (values.message.length < 10 || values.message.length > 4000) errors.message = "A few words about the project (10–4000 characters).";
  if (Object.keys(errors).length) return { status: "error", errors, values, message: "Check the highlighted fields." };

  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  if (!key || !to) {
    // shortcut: no mail provider configured; dev logs the message, production refuses so nothing is silently lost
    if (process.env.NODE_ENV !== "production") {
      console.info("[contact] message (no RESEND_API_KEY/CONTACT_TO set):", values);
      return { status: "ok", errors: {}, values: {} };
    }
    return { status: "error", errors: {}, values, message: "The form isn't connected yet — please email me directly." };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
        to,
        reply_to: values.email,
        subject: `New ${values.type} project from ${values.name}`,
        text: `${values.message}\n\nBudget: ${values.budget || "—"}\nFrom: ${values.name} <${values.email}>`,
      }),
    });
    if (!res.ok) throw new Error(`Resend ${res.status}`);
    return { status: "ok", errors: {}, values: {} };
  } catch (e) {
    console.error("[contact] send failed", e);
    return { status: "error", errors: {}, values, message: "Couldn't send right now — please try again or email me directly." };
  }
}
