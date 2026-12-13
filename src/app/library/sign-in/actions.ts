"use server";
import { site } from "@/content/site";
import { sendMagicLink } from "@/lib/library/auth";

export async function emailLink(_: unknown, form: FormData) {
  const email = String(form.get("email") ?? "").trim().slice(0, 254);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "That doesn't look like an email." };
  // never from request headers: a forged Host would mail the token to someone else's domain
  const origin = process.env.NODE_ENV === "production" ? site.url : (process.env.LIBRARY_DEV_ORIGIN ?? "http://localhost:3100");
  await sendMagicLink(email, origin);
  // Same answer for invited and uninvited emails.
  return { sent: true as const };
}
