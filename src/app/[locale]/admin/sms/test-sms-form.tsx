"use client";

import { useActionState } from "react";
import { sendTestSmsAction, type SendTestSmsState } from "./actions";
import type { SmsLocale } from "@/lib/sms/templates";

const initialState: SendTestSmsState = { ok: false, message: "" };

export function TestSmsForm({ defaultPhone, locale }: { defaultPhone: string; locale: SmsLocale }) {
  const [state, action, pending] = useActionState(sendTestSmsAction, initialState);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-black" htmlFor="phone">
          Phone (+216...)
        </label>
        <input
          id="phone"
          name="phone"
          defaultValue={defaultPhone}
          required
          pattern="^\+216\d{8}$"
          className="mt-2 w-full rounded-none border border-black/20 px-4 py-3 text-sm outline-none ring-0 focus:border-blue-700"
          placeholder="+21626337185"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-black" htmlFor="locale">
            Locale
          </label>
          <select
            id="locale"
            name="locale"
            defaultValue={locale}
            className="mt-2 w-full rounded-none border border-black/20 px-4 py-3 text-sm"
          >
            <option value="fr">FR</option>
            <option value="ar">AR</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-black" htmlFor="type">
            Template
          </label>
          <select
            id="type"
            name="type"
            defaultValue="verification_code"
            className="mt-2 w-full rounded-none border border-black/20 px-4 py-3 text-sm"
          >
            <option value="verification_code">Verification code</option>
            <option value="booking_confirmed">Booking confirmed</option>
            <option value="car_ready">Car ready</option>
            <option value="free_wash_earned">Free wash earned</option>
          </select>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-11 items-center justify-center rounded-none bg-black px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
      >
        {pending ? "Sending..." : "Send test SMS"}
      </button>

      {state.message ? (
        <p
          className={`rounded-none px-4 py-3 text-sm ${state.ok ? "bg-white text-blue-700 border border-blue-700" : "bg-white text-blue-700 border border-blue-700"}`}
          role="status"
        >
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
