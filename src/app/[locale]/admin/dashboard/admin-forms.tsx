"use client";

import { useActionState } from "react";
import {
  updateServiceAction,
  updateSettingsAction,
  setStaffRoleAction,
  type ActionState,
} from "./actions";

const initial: ActionState = { ok: false, message: "" };

function Feedback({ state }: { state: ActionState }) {
  if (!state.message) return null;
  return (
    <p
      role="status"
      aria-live="polite"
      className={`mt-3 rounded-ui border px-3.5 py-2.5 text-xs font-medium ${
        state.ok
          ? "border-emerald-700/25 bg-emerald-50 text-emerald-800"
          : "border-red-700/25 bg-red-50 text-red-800"
      }`}
    >
      {state.message}
    </p>
  );
}

export function ServiceForm({
  locale,
  service,
  labels,
}: {
  locale: "fr" | "ar";
  service: { id: string; name: string; price_tnd: number; duration_min: number; active: boolean };
  labels: { price: string; duration: string; active: string; save: string };
}) {
  const [state, action, pending] = useActionState(updateServiceAction, initial);
  return (
    <form action={action} className="rounded-ui border border-line bg-paper p-4">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="id" value={service.id} />
      <p className="font-bold text-ink">{service.name}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-end">
        <label className="block text-sm">
          <span className="mb-1.5 block text-xs font-semibold text-muted">{labels.price}</span>
          <input
            name="price_tnd"
            type="number"
            step="0.5"
            min={0}
            defaultValue={String(service.price_tnd)}
            className="field !min-h-11 !text-sm"
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-xs font-semibold text-muted">{labels.duration}</span>
          <input
            name="duration_min"
            type="number"
            min={10}
            step={5}
            defaultValue={String(service.duration_min)}
            className="field !min-h-11 !text-sm"
          />
        </label>
        <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-ink">
          <input type="checkbox" name="active" defaultChecked={service.active} className="h-4 w-4 accent-[#1d4ed8]" />
          {labels.active}
        </label>
        <button type="submit" disabled={pending} className="btn btn-dark btn-sm !min-h-11">
          {labels.save}
        </button>
      </div>
      <Feedback state={state} />
    </form>
  );
}

export function SettingsForm({
  locale,
  defaults,
  labels,
}: {
  locale: "fr" | "ar";
  defaults: { open: string; close: string; closedDays: string; washBays: string };
  labels: {
    open: string;
    close: string;
    closedDays: string;
    washBays: string;
    save: string;
  };
}) {
  const [state, action, pending] = useActionState(updateSettingsAction, initial);
  return (
    <form action={action} className="mt-4">
      <input type="hidden" name="locale" value={locale} />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-1.5 block text-xs font-semibold text-muted">{labels.open}</span>
          <input name="open" type="time" defaultValue={defaults.open} className="field" />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-xs font-semibold text-muted">{labels.close}</span>
          <input name="close" type="time" defaultValue={defaults.close} className="field" />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-xs font-semibold text-muted">{labels.closedDays}</span>
          <input name="closed_days" defaultValue={defaults.closedDays} className="field" />
        </label>
        <label className="block text-sm">
          <span className="mb-1.5 block text-xs font-semibold text-muted">{labels.washBays}</span>
          <input name="wash_bays" type="number" min={1} defaultValue={defaults.washBays} className="field" />
        </label>
      </div>
      <button type="submit" disabled={pending} className="btn btn-dark btn-sm mt-4 !min-h-11">
        {labels.save}
      </button>
      <Feedback state={state} />
    </form>
  );
}

export function StaffRoleForm({
  locale,
  labels,
}: {
  locale: "fr" | "ar";
  labels: { phone: string; setRole: string };
}) {
  const [state, action, pending] = useActionState(setStaffRoleAction, initial);
  return (
    <form action={action} className="mt-5">
      <input type="hidden" name="locale" value={locale} />
      <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
        <label className="block text-sm">
          <span className="sr-only">{labels.phone}</span>
          <input name="phone" placeholder={labels.phone} required pattern="^\+216\d{8}$" dir="ltr" className="field" />
        </label>
        <label className="block text-sm">
          <span className="sr-only">{labels.setRole}</span>
          <select name="role" className="field" defaultValue="staff">
            <option value="staff">staff</option>
            <option value="admin">admin</option>
            <option value="customer">customer</option>
          </select>
        </label>
        <button type="submit" disabled={pending} className="btn btn-dark">
          {labels.setRole}
        </button>
      </div>
      <Feedback state={state} />
    </form>
  );
}
