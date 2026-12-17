"use client";

import { useEffect, useState } from "react";
import { useActionState } from "react";
import { createClient } from "@/lib/supabase/client";
import { staffConfirmBookingAction, type ActionState } from "@/app/[locale]/book/actions";

type Booking = { id: string; status: string; starts_at: string; customer_id: string; service_id: string };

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
    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <div className="mt-8 rounded-none border border-black/15 bg-white p-6">
      <h2 className="text-sm font-semibold text-black">{locale === "fr" ? "Réservations du jour (live)" : "حجوزات اليوم (مباشر)"}</h2>
      {state.message ? <p className={`mt-3 rounded-none px-4 py-3 text-sm ${state.ok ? "bg-white text-blue-700 border border-blue-700" : "bg-white text-blue-700 border border-blue-700"}`}>{state.message}</p> : null}
      <ul className="mt-4 space-y-2">
        {rows.length === 0 ? <li className="text-sm text-neutral-600">—</li> : rows.map((b) => (
          <li key={b.id} className="rounded-none border border-black/15 px-4 py-3 text-sm">
            <div className="font-medium text-black" dir="ltr">{new Date(b.starts_at).toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Tunis" })} · {b.status}</div>
            <div className="mt-2 flex gap-2">
              {b.status === "pending" ? (
                <>
                  <form action={action}><input type="hidden" name="locale" value={locale} /><input type="hidden" name="bookingId" value={b.id} /><input type="hidden" name="status" value="confirmed" /><button disabled={pending} className="rounded-none bg-blue-700 px-3 py-2 text-xs font-semibold text-white">Confirmer</button></form>
                  <form action={action}><input type="hidden" name="locale" value={locale} /><input type="hidden" name="bookingId" value={b.id} /><input type="hidden" name="status" value="cancelled" /><button disabled={pending} className="rounded-none border border-blue-700 px-3 py-2 text-xs font-semibold text-blue-700">Refuser</button></form>
                </>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
