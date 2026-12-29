"use client";

import { useEffect, useState, useActionState } from "react";
import { createClient } from "@/lib/supabase/client";
import { staffConfirmBookingAction, type ActionState } from "@/app/[locale]/book/actions";

type Booking = { id: string; status: string; starts_at: string; customer_id: string; service_id: string };

const statusStyles: Record<string, string> = {
  pending: "border-amber-600/25 bg-amber-50 text-amber-800",
  confirmed: "border-accent/25 bg-accent-soft text-accent",
  in_progress: "border-accent/25 bg-accent-soft text-accent",
  done: "border-emerald-700/20 bg-emerald-50 text-emerald-800",
  cancelled: "border-ink/15 bg-paper text-muted",
  no_show: "border-red-700/20 bg-red-50 text-red-800",
};

export function LiveBookings({ locale, initial }: { locale: "fr" | "ar"; initial: Booking[] }) {
  const [rows, setRows] = useState<Booking[]>(initial);
  const [state, action, pending] = useActionState(staffConfirmBookingAction, { ok: false, message: "" } as ActionState);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("bookings-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, (payload) => {
        setRows((prev) => {
          const next = [...prev];
          if (payload.eventType === "DELETE") {
            return next.filter((r) => r.id !== (payload.old as Booking).id);
          }
          const row = payload.new as Booking;
          const idx = next.findIndex((r) => r.id === row.id);
          if (idx >= 0) next[idx] = { ...next[idx], ...row };
          else next.unshift(row);
          return next.sort((a, b) => a.starts_at.localeCompare(b.starts_at));
        });
      })
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="rounded-ui border border-line bg-white p-5 sm:p-7">
      <div className="flex items-center gap-2">
        <span className="status-dot status-dot--open" aria-hidden="true" />
        <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">
          {locale === "fr" ? "Réservations du jour (live)" : "حجوزات اليوم (مباشر)"}
        </h2>
      </div>
      {state.message ? (
        <p
          role="status"
          className={`mt-3 rounded-ui border px-4 py-3 text-sm font-medium ${
            state.ok
              ? "border-emerald-700/25 bg-emerald-50 text-emerald-800"
              : "border-red-700/25 bg-red-50 text-red-800"
          }`}
        >
          {state.message}
        </p>
      ) : null}
      <ul className="mt-4 space-y-2.5">
        {rows.length === 0 ? (
          <li className="rounded-ui border border-dashed border-ink/20 bg-paper px-4 py-4 text-sm text-muted">
            {locale === "fr" ? "Aucune réservation pour aujourd'hui." : "لا حجوزات لليوم."}
          </li>
        ) : (
          rows.map((b) => (
            <li key={b.id} className="rounded-ui border border-line bg-paper px-4 py-3.5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-ink tnum" dir="ltr">
                  {new Date(b.starts_at).toLocaleTimeString("fr-TN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    timeZone: "Africa/Tunis",
                  })}
                </span>
                <span className={`rounded-[3px] border px-2 py-0.5 text-[11px] font-bold ${statusStyles[b.status] ?? "border-ink/15 bg-white text-muted"}`}>
                  {b.status}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {b.status === "pending" ? (
                  <>
                    <form action={action}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="bookingId" value={b.id} />
                      <input type="hidden" name="status" value="confirmed" />
                      <button type="submit" disabled={pending} className="btn btn-primary btn-sm !min-h-9">
                        {locale === "fr" ? "Confirmer" : "تأكيد"}
                      </button>
                    </form>
                    <form action={action}>
                      <input type="hidden" name="locale" value={locale} />
                      <input type="hidden" name="bookingId" value={b.id} />
                      <input type="hidden" name="status" value="cancelled" />
                      <button type="submit" disabled={pending} className="btn btn-outline btn-sm !min-h-9">
                        {locale === "fr" ? "Refuser" : "رفض"}
                      </button>
                    </form>
                  </>
                ) : null}
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
