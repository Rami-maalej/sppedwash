"use client";

import { useActionState } from "react";
import { ArrowRight } from "@/components/icons";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = { ok: false, message: "" };

type LoginLabels = {
  phoneLabel: string;
  phonePlaceholder: string;
  phoneHelp: string;
  nameLabel: string;
  namePlaceholder: string;
  nameHelp: string;
  submit: string;
  submitting: string;
};

export function LoginForm({
  locale,
  next,
  labels,
}: {
  locale: "fr" | "ar";
  next?: string;
  labels: LoginLabels;
}) {
  const [state, action, pending] = useActionState(loginAction, initial);
  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="phone">
          {labels.phoneLabel}
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          pattern="^\+216\d{8}$"
          placeholder="+21626337185"
          dir="ltr"
          aria-describedby="phone-help"
          className="field tnum"
          style={{ textAlign: "start" }}
        />
        <p id="phone-help" className="mt-2 text-xs leading-5 text-muted">
          {labels.phoneHelp}
        </p>
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="name">
          {labels.nameLabel}
        </label>
        <input
          id="name"
          name="name"
          autoComplete="name"
          placeholder={labels.namePlaceholder}
          maxLength={60}
          aria-describedby="name-help"
          className="field"
        />
        <p id="name-help" className="mt-2 text-xs leading-5 text-muted">
          {labels.nameHelp}
        </p>
      </div>
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? labels.submitting : labels.submit}
        {!pending ? <ArrowRight size={17} /> : null}
      </button>
      {state.message ? (
        <p
          role="alert"
          aria-live="assertive"
          className="rounded-ui border border-red-700/25 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
