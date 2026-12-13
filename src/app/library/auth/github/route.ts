import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { token } from "@/lib/library/session";

export async function GET(req: Request) {
  await connection(); // per-request state: never prerender
  const id = process.env.GITHUB_CLIENT_ID;
  if (!id) redirect("/library/sign-in?github=off");
  const state = token();
  (await cookies()).set("lib_oauth_state", state, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/library/auth", maxAge: 600,
  });
  const u = new URL("https://github.com/login/oauth/authorize");
  u.search = new URLSearchParams({
    client_id: id,
    redirect_uri: new URL("/library/auth/github/callback", req.url).href,
    scope: "read:user user:email",
    state,
  }).toString();
  redirect(u.href);
}
