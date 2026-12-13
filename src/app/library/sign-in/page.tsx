import type { Metadata } from "next";
import { Suspense } from "react";
import { GateFrame } from "@/components/library/molecules/GateFrame";
import { GateScene } from "@/components/library/sections/GateScene";
import { SignInPanel } from "./SignInPanel";

export const metadata: Metadata = { title: "Sign in" };

const NOTICE: Record<string, string> = {
  expired: "That link has expired or was already used. Ask for a new one.",
  state: "Sign-in was interrupted. Try again.",
  github: "GitHub didn't let us in. Try again or use email.",
};

export default function SignIn({ searchParams }: PageProps<"/library/sign-in">) {
  return (
    <GateFrame footL="Private · by invitation" scene={<GateScene shape="book" className="absolute inset-x-0 top-20 -z-10 mx-auto h-[46svh] w-full max-w-3xl blur-[3px] opacity-60" />}>
      <Suspense fallback={<SignInPanel github={Boolean(process.env.GITHUB_CLIENT_ID)} />}>
        <Panel q={searchParams} />
      </Suspense>
    </GateFrame>
  );
}

async function Panel({ q }: { q: PageProps<"/library/sign-in">["searchParams"] }) {
  const p = await q;
  const key = p.expired ? "expired" : typeof p.error === "string" ? p.error : "";
  return <SignInPanel notice={NOTICE[key]} github={Boolean(process.env.GITHUB_CLIENT_ID)} />;
}
