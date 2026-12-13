"use client";
import { useActionState, useRef, useState } from "react";
import { sendMessage } from "@/app/contact/actions";
import { Button } from "@/components/atoms/Button";
import { Label } from "@/components/atoms/Label";
import { Script } from "@/components/atoms/Script";
import { Tag } from "@/components/atoms/Tag";
import { Toast } from "@/components/molecules/Toast";
import { BUDGETS, PROJECT_TYPES, type ContactState, type Field } from "@/content/contact";
import { cn } from "@/lib/cn";
import { gsap, reducedMotion, useGSAP } from "@/lib/gsap";

const initial: ContactState = { status: "idle", errors: {}, values: {} };
const input =
  "mt-2 w-full rounded-sm border border-line bg-void/60 px-3.5 py-3 text-bone outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-mute focus:border-bone/60 focus:shadow-[0_0_0_3px_rgb(237_234_228/0.06)] aria-[invalid=true]:border-pink";

/* D9 · 04/05 — form (server action, server-side validation, errors per field) that
   turns into the "Thank you!" state on success, with the "Message sent" toast. */
export function ContactForm({ service }: { service: string | null }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  const root = useRef<HTMLDivElement>(null);
  const [sent, setSent] = useState(0); // bumps on each success → toast id
  const [lastState, setLastState] = useState(state);
  if (state !== lastState) {
    setLastState(state); // derive from the new action result during render (no effect needed)
    if (state.status === "ok") setSent((n) => n + 1);
  }
  const [type, setType] = useState(state.values.type ?? (PROJECT_TYPES as readonly string[]).find((t) => t === service) ?? (service === "consulting" ? "other" : "web"));
  const [budget, setBudget] = useState(state.values.budget ?? "");

  useGSAP(
    () => {
      if (state.status !== "ok") return;
      root.current!.scrollIntoView({ block: "center", behavior: reducedMotion() ? "auto" : "smooth" });
      if (reducedMotion()) return;
      gsap.from("[data-thanks]", { clipPath: "inset(0 100% 0 0)", duration: 1.3, ease: "power2.inOut" });
      gsap.from("[data-after]", { autoAlpha: 0, y: 16, stagger: 0.1, delay: 0.7 });
    },
    { dependencies: [state], scope: root },
  );

  const err = (f: Field) =>
    state.errors[f] && (
      <p id={`${f}-err`} className="mt-1.5 text-small text-pink">
        {state.errors[f]}
      </p>
    );
  const a11y = (f: Field) => ({ "aria-invalid": !!state.errors[f], "aria-describedby": state.errors[f] ? `${f}-err` : undefined });

  if (state.status === "ok")
    return (
      <div ref={root} className="flex min-h-[32rem] flex-col items-center justify-center text-center">
        <h1 className="sr-only">Message sent</h1>
        <span data-thanks className="block">
          <Script className="inline-block -rotate-6 text-[clamp(4rem,9vw,7.5rem)]">Thank you!</Script>
        </span>
        <p data-after className="mt-6 font-serif text-h2">Your message is on its way.</p>
        <p data-after className="mt-2 text-bone/70">I usually reply within 24 hours.</p>
        <div data-after className="mt-8">
          <Button href="/" variant="outline" size="sm" arrow="arrow-up-right" arrowStyle="inline">Back to home</Button>
        </div>
        <Toast id={sent}>Message sent</Toast>
      </div>
    );

  return (
    <div ref={root}>
      <h1 className="font-serif text-h1 leading-[0.95]">
        <Script className="mb-[0.08em] block w-max -rotate-6 text-[0.62em]">together</Script>
        Let&rsquo;s build something.
      </h1>
      <form action={action} noValidate className="mt-8 grid gap-5 sm:grid-cols-2">
        {/* honeypot — hidden from people and assistive tech */}
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
        <label className="block">
          <Label className="text-bone">Name</Label>
          <input name="name" autoComplete="name" required maxLength={80} defaultValue={state.values.name} className={input} {...a11y("name")} />
          {err("name")}
        </label>
        <label className="block">
          <Label className="text-bone">Email</Label>
          <input name="email" type="email" autoComplete="email" required defaultValue={state.values.email} className={input} {...a11y("email")} />
          {err("email")}
        </label>
        <fieldset className="sm:col-span-2">
          <legend><Label className="text-bone">Project type</Label></legend>
          <input type="hidden" name="type" value={type} />
          <div className="mt-2 flex flex-wrap gap-2">
            {PROJECT_TYPES.map((t) => (
              <Tag key={t} as="button" selected={type === t} onClick={() => setType(t)}>{t}</Tag>
            ))}
          </div>
          {err("type")}
        </fieldset>
        <fieldset className="sm:col-span-2">
          <legend><Label className="text-bone">Budget</Label> <span className="text-small text-mute">(optional)</span></legend>
          <input type="hidden" name="budget" value={budget} />
          <div className="mt-2 flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <Tag key={b} as="button" selected={budget === b} onClick={() => setBudget(budget === b ? "" : b)}>{b}</Tag>
            ))}
          </div>
          {err("budget")}
        </fieldset>
        <label className="block sm:col-span-2">
          <Label className="text-bone">Message</Label>
          <textarea name="message" rows={5} required minLength={10} maxLength={4000} defaultValue={state.values.message} placeholder="What are you building, and by when?" className={cn(input, "resize-y")} {...a11y("message")} />
          {err("message")}
        </label>
        <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
          <Button type="submit" aria-disabled={pending} onClick={(e) => pending && e.preventDefault()} className={pending ? "opacity-60" : ""}>
            {pending ? "Sending…" : "Send message"}
          </Button>
          {state.status === "error" && state.message && (
            <p role="alert" className="text-small text-pink">{state.message}</p>
          )}
        </div>
      </form>
    </div>
  );
}
