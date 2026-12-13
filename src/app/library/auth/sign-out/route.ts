import { redirect } from "next/navigation";
import { deleteSession } from "@/lib/library/session";

// POST only, so a prefetch or <img> can't sign you out.
export async function POST() {
  await deleteSession();
  redirect("/library");
}
