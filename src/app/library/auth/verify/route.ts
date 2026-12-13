import { redirect } from "next/navigation";
import { redeemMagicLink } from "@/lib/library/auth";

export async function GET(req: Request) {
  const ok = await redeemMagicLink(new URL(req.url).searchParams.get("token") ?? "");
  redirect(ok ? "/library" : "/library/sign-in?expired=1");
}
