"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Check } from "@/components/icons";
import {
  createBookingAction,
  cancelBookingAction,
  type ActionState,
} from "./actions";

const initial: ActionState = { ok: false, message: "" };

export type SlotView = {
  startsAt: string;
  time: string;
  available: boolean;
};

export function BookingForm({
  locale,
  serviceId,
  slots,
  labels,
  confirmLabel,
}: {
  locale: "fr" | "ar";
  serviceId: string;
  slots: SlotView[];
  labels: { available: string; full: string; slots: string; noSlots: string; noSlotsHelp: string };
  confirmLabel: string;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(createBookingAction, initial);

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="space-y-5">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="serviceId" value={serviceId} />

      <div>
        <h2 className="text-base font-bold text-ink">{labels.slots}</h2>
        {slots.length === 0 ? (
          <div className="mt-4 rounded-ui border border-dashed border-ink/20 bg-paper px-4 py-6 text-center">
            <p className="font-semibold text-ink">{labels.noSlots}</p>
            <p className="mt-1 text-sm text-muted">{labels.noSlotsHelp}</p>
          </div>
        ) : (
          <fieldset className="mt-4">
            <legend className="sr-only">{labels.slots}</legend>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {slots.map((slot) => (
                <label
                  key={slot.startsAt}
                  className={`relative flex min-h-12 cursor-pointer items-center justify-between gap-2 rounded-ui border px-3.5 text-sm font-semibold transition-colors has-[:checked]:border-accent has-[:checked]:bg-accent has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent ${
                    slot.available
                      ? "border-ink/15 bg-white text-ink hover:border-accent"
                      : "cursor-not-allowed border-ink/10 bg-paper text-ink/35"
                  }`}
                >
                  <input
                    type="radio"
                    name="startsAt"
                    value={slot.startsAt}
                    disabled={!slot.available}
                    required
                    className="sr-only"
                  />
                  <span className="tnum" dir="ltr">{slot.time}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-wide opacity-70">
                    {slot.available ? labels.available : labels.full}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <button type="submit" disabled={pending} className="btn btn-primary w-full sm:w-auto">
        <Calendar size={17} />
        {pending ? "…" : confirmLabel}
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

export function CancelBookingButton({
  locale,
  bookingId,
  label,
}: {
  locale: "fr" | "ar";
  bookingId: string;
  label: string;
}) {
  const router = useRouter();
  const [state, action, pending] = useActionState(cancelBookingAction, initial);

  useEffect(() => {
    if (state.ok) router.refresh();
  }, [state, router]);

  return (
    <form action={action} className="inline-flex flex-col items-end gap-1">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="bookingId" value={bookingId} />
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-ui border border-ink/15 px-3 text-xs font-bold text-ink transition-colors hover:border-red-700/40 hover:bg-red-50 hover:text-red-800 disabled:opacity-50"
      >
        {label}
      </button>
      {state.message && !state.ok ? (
        <span role="alert" className="text-[11px] text-red-700">{state.message}</span>
      ) : null}
      {state.ok ? (
        <span role="status" className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
          <Check size={12} />
          {state.message}
        </span>
      ) : null}
    </form>
  );
}
