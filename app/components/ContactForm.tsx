"use client";

import { useActionState, useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { CheckCircle2, Loader2, Send, AlertCircle } from "lucide-react";
import { submitContact, type ContactActionState } from "@/app/actions";

const initialState: ContactActionState = {
  success: false,
  message: "",
};

export function ContactForm() {
  const [turnstileToken, setTurnstileToken] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, isPending] = useActionState(
    async (prev: ContactActionState, formData: FormData) => {
      const result = await submitContact(prev, formData);
      if (result.success) {
        formRef.current?.reset();
        setTurnstileToken("");
      }
      return result;
    },
    initialState
  );

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        if (turnstileToken) {
          formData.set("cf-turnstile-response", turnstileToken);
        }
        await formAction(formData);
      }}
      className="space-y-4 rounded-2xl border border-[#262633] bg-[#121218] p-6 sm:p-8"
      noValidate
    >
      {/* Hidden honeypot for spam bots */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="mb-1.5 block text-sm font-medium text-zinc-200">
            Full name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            placeholder="Aarav Sharma"
            className="w-full rounded-xl border border-[#2a2a38] bg-[#0b0b0f] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
          {state.fieldErrors?.name && (
            <p className="mt-1 text-xs text-rose-400">{state.fieldErrors.name}</p>
          )}
        </div>

        <div>
          <label htmlFor="contact-email" className="mb-1.5 block text-sm font-medium text-zinc-200">
            Email address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            placeholder="you@example.com"
            className="w-full rounded-xl border border-[#2a2a38] bg-[#0b0b0f] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
          />
          {state.fieldErrors?.email && (
            <p className="mt-1 text-xs text-rose-400">{state.fieldErrors.email}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="contact-message" className="mb-1.5 block text-sm font-medium text-zinc-200">
          How can we help?
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          required
          placeholder="List your restaurant, report an order issue, or ask about campus partnerships..."
          className="w-full resize-none rounded-xl border border-[#2a2a38] bg-[#0b0b0f] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
        />
        {state.fieldErrors?.message && (
          <p className="mt-1 text-xs text-rose-400">{state.fieldErrors.message}</p>
        )}
      </div>

      {siteKey && (
        <div className="pt-1">
          <Turnstile
            siteKey={siteKey}
            onSuccess={(token) => setTurnstileToken(token)}
            options={{ theme: "dark" }}
          />
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isPending ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send message
          </>
        )}
      </button>

      {state.message && (
        <div
          role="status"
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm ${
            state.success
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : "border-rose-500/30 bg-rose-500/10 text-rose-300"
          }`}
        >
          {state.success ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{state.message}</span>
        </div>
      )}
    </form>
  );
}
