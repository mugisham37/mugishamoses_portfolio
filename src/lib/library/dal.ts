import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { readSession, type SessionUser } from "./session";

/** The real auth check. Every library page, action and route handler goes through here. */
export const verifySession = cache(async (): Promise<SessionUser> => {
  const user = await readSession();
  if (!user) redirect("/library");
  return user;
});

/** Same, but returns null instead of redirecting (gate page, route handlers). */
export const currentUser = cache(readSession);

export async function requireOwner(): Promise<SessionUser> {
  const user = await verifySession();
  if (user.role !== "owner") redirect("/library");
  return user;
}

/** Kinds a user may see: owners see everything, guests their collections minus owner-only kinds. */
export function visibleKinds(u: SessionUser): string[] | null {
  return u.role === "owner" ? null : u.collections.filter((k) => k !== "job" && k !== "film");
}
