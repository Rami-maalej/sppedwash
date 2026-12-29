"use client";

import { useActionState } from "react";
import { sendTestSmsAction, type SendTestSmsState } from "./actions";
import type { SmsLocale } from "@/lib/sms/templates";

const initialState: SendTestSmsState = { ok: false, message: "" };

export function TestSmsForm({
  defaultPhone,
  locale,
  labels,
}: {
  defaultPhone: string;
  locale: SmsLocale;
  labels: { phone: string; locale: string; template: string; send: string; sending: string };
}) {
  const [state, action, pending] = useActionState(sendTestSmsAction, initialState);

  return (
    <form action={action} className="space-y-5">
      <div>
        <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="phone">
          {labels.phone}
        </label>
        <input
          id="phone"
          name="phone"
          defaultValue={defaultPhone}
          required
          pattern="^\+216\d{8}$"
          dir="ltr"
          className="field tnum"
          placeholder="+21626337185"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="locale">
            {labels.locale}
          </label>
          <select id="locale" name="locale" defaultValue={locale} className="field">
            <option value="fr">FR</option>
            <option value="ar">AR</option>
          </select>
        </div>
        <div>
          <label className="mb-2 block text-sm font-semibold text-ink" htmlFor="type">
            {labels.template}
          </label>
          <select id="type" name="type" defaultValue="verification_code" className="field">
            <option value="verification_code">Verification code</option>
            <option value="booking_confirmed">Booking confirmed</option>
            <option value="car_ready">Car ready</option>
            <option value="free_wash_earned">Free wash earned</option>
          </select>
        </div>
      </div>

      <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
        {pending ? labels.sending : labels.send}
      </button>

      {state.message ? (
        <p
          role="status"
          aria-live="polite"
          className={`rounded-ui border px-4 py-3 text-sm font-medium ${
            state.ok
              ? "border-emerald-700/25 bg-emerald-50 text-emerald-800"
              : "border-red-700/25 bg-red-50 text-red-800"
          }`}
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
