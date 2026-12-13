"use client";
import Link from "next/link";
import { useActionState } from "react";
import { Icon } from "@/components/atoms/Icon";
import { emailLink } from "./actions";

const pill = "inline-flex h-12 w-full items-center justify-center gap-3 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-yellow";

export function SignInPanel({ notice, github }: { notice?: string; github: boolean }) {
  const [state, act, pending] = useActionState(emailLink, null);
  return (
    <div role="dialog" aria-labelledby="signin-h" className="relative w-full max-w-sm rounded-lg border border-bone/15 bg-surface/70 p-8 text-left shadow-2xl backdrop-blur-xl">
      <Link href="/library" aria-label="Close" className="absolute right-5 top-5 text-bone/70 hover:text-bone">
        <Icon name="close" className="size-5" />
      </Link>
      <p className="mono-label text-bone/80">The Library</p>
      <h1 id="signin-h" className="mt-3 font-serif text-6xl leading-none">Sign in</h1>
      <p className="mt-4 text-bone/80">Only invited people can enter.</p>
      {notice && <p role="status" className="mt-4 text-sm text-orange">{notice}</p>}
      {github && (
        <a href="/library/auth/github" className={`${pill} mt-6 bg-bone text-void hover:bg-white`}>
          <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="currentColor"><path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.1 0 4.6-2.8 5.6-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"/></svg>
          Continue with GitHub
        </a>
      )}
      {github && (
        <div className="my-5 flex items-center gap-4 mono-label text-bone/50">
          <span className="h-px flex-1 bg-bone/15" />or<span className="h-px flex-1 bg-bone/15" />
        </div>
      )}
      {state && "sent" in state ? (
        <p role="status" className="rounded-md border border-bone/15 p-4 text-sm text-bone/85">
          If you're invited, a link is on its way. It works once, for 15 minutes.
        </p>
      ) : (
        <form action={act} className="grid gap-3">
          <label htmlFor="email" className="sr-only">Email</label>
          <input
            id="email" name="email" type="email" required autoComplete="email" placeholder="you@email.com"
            aria-invalid={Boolean(state?.error)} aria-describedby={state?.error ? "email-err" : undefined}
            className="h-12 rounded-sm border border-bone/30 bg-transparent px-4 text-bone placeholder:text-bone/40 focus:border-bone focus:outline-none"
          />
          {state?.error && <p id="email-err" className="text-sm text-orange">{state.error}</p>}
          <button disabled={pending} className={`${pill} border border-bone/40 text-bone hover:border-bone disabled:opacity-60`}>
            {pending ? "Sending…" : "Email me a sign-in link"}
          </button>
        </form>
      )}
      <p className="mt-6 text-center mono-label text-[0.65rem] text-bone/50">No sign-up · access is by invitation</p>
    </div>
  );
}
