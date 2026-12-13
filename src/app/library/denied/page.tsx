import type { Metadata } from "next";
import Link from "next/link";
import { GateFrame } from "@/components/library/molecules/GateFrame";
import { GateScene } from "@/components/library/sections/GateScene";

export const metadata: Metadata = { title: "No access" };

/** D28-C — GitHub account not on the invite list. No session exists here, so no email is shown. */
export default function Denied() {
  return (
    <GateFrame footL="Error 403 · not invited" scene={<GateScene shape="padlock" className="absolute inset-x-0 top-20 -z-10 mx-auto h-[44svh] w-full max-w-xl" />}>
      <div className="mt-[34svh] flex flex-col items-center">
        <p className="mono-label tracking-[.3em] text-bone/80">Access</p>
        <h1 className="mt-3 font-serif text-[clamp(2.8rem,6vw,4.5rem)] leading-none">This room is private.</h1>
        <p className="mt-5 max-w-md text-bone/80">You're signed in with GitHub, but this account isn't on the list. Ask Moses for an invitation.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="inline-flex h-11 items-center rounded-full bg-bone px-7 text-void hover:bg-white">Back to portfolio</Link>
          <Link href="/library/sign-in" className="inline-flex h-11 items-center rounded-full border border-bone/40 px-7 hover:border-bone">Use another account</Link>
        </div>
      </div>
    </GateFrame>
  );
}
