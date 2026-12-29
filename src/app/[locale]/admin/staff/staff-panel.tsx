"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  searchCustomerAction,
  startWashAction,
  finishWashAction,
  voidWashAction,
  type SearchResult,
  type ActionState,
} from "./actions";
import { QrCode, Search } from "@/components/icons";
import { LoyaltySlots } from "@/components/ui/loyalty-slots";

export function StaffPanel({
  locale,
  dict,
}: {
  locale: "fr" | "ar";
  dict: import("@/lib/i18n/dictionaries").Dictionary;
}) {
  const [q, setQ] = useState("");
  const [scanning, setScanning] = useState(false);
  const scannerRef = useRef<{ stop: () => Promise<void> } | null>(null);
  const scannerDivId = "qr-reader";

  const [searchState, searchAction, searchPending] = useActionState(searchCustomerAction, {
    ok: false,
    message: "",
  } as SearchResult);

  const [startState, startAction, startPending] = useActionState(startWashAction, { ok: false, message: "" } as ActionState);
  const [finishState, finishAction, finishPending] = useActionState(finishWashAction, { ok: false, message: "" } as ActionState);
  const [voidState, voidAction, voidPending] = useActionState(voidWashAction, { ok: false, message: "" } as ActionState);

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  async function toggleScan() {
    if (scanning) {
      if (scannerRef.current) {
        await scannerRef.current.stop().catch(() => {});
        scannerRef.current = null;
      }
      setScanning(false);
      return;
    }
    setScanning(true);
    const { Html5Qrcode } = await import("html5-qrcode");
    const scanner = new Html5Qrcode(scannerDivId);
    scannerRef.current = {
      stop: async () => {
        try {
          await scanner.stop();
          scanner.clear();
        } catch {
          // ignore
        }
      },
    };
    await scanner.start(
      { facingMode: "environment" },
      { fps: 10, qrbox: 220 },
      (decoded) => {
        setQ(decoded);
        scanner.stop().then(() => scanner.clear()).catch(() => {});
        scannerRef.current = null;
        setScanning(false);
      },
      () => {},
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <form action={searchAction} className="flex flex-col gap-2.5 sm:flex-row">
          <label htmlFor="staff-q" className="sr-only">{dict.staff.searchPlaceholder}</label>
          <div className="relative flex-1">
            <Search size={17} className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="staff-q"
              name="q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={dict.staff.searchPlaceholder}
              className="field !ps-10"
            />
          </div>
          <button
            type="submit"
            disabled={searchPending}
            className="btn btn-primary sm:w-auto"
          >
            {dict.staff.search}
          </button>
        </form>
        <button
          type="button"
          onClick={toggleScan}
          className="btn btn-outline w-full sm:w-auto"
        >
          <QrCode size={17} />
          {scanning ? dict.staff.scanStop : dict.staff.scanStart}
        </button>
        <div id={scannerDivId} className={scanning ? "overflow-hidden rounded-ui border border-line" : "hidden"} />
      </div>

      {searchState.message ? (
        <p
          role="status"
          aria-live="polite"
          className={`rounded-ui border px-4 py-3 text-sm font-medium ${
            searchState.ok
              ? "border-emerald-700/25 bg-emerald-50 text-emerald-800"
              : "border-amber-600/25 bg-amber-50 text-amber-900"
          }`}
        >
          {searchState.message === "found" ? dict.staff.found : searchState.message === "notFound" ? dict.staff.notFound : searchState.message}
        </p>
      ) : null}

      {searchState.ok && searchState.customer ? (
        <div className="space-y-5">
          <div className="rounded-ui border border-ink/15 bg-paper p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{dict.staff.customer}</p>
                <p className="mt-1 font-bold text-ink">{searchState.customer.full_name || searchState.customer.phone}</p>
                <p className="mt-0.5 text-xs text-muted tnum" dir="ltr">{searchState.customer.phone}</p>
              </div>
              <div className="text-end">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{dict.staff.count}</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-ink">
                  {searchState.customer.count}
                  <span className="text-base font-semibold text-muted"> / 5</span>
                </p>
              </div>
            </div>
            <LoyaltySlots count={searchState.customer.count} freeLabel={dict.dashboard.freeWash} className="mt-4" />
          </div>

          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted">
              {dict.staff.bookings} ({dict.staff.today})
            </h2>
            {searchState.customer.bookings.length === 0 ? (
              <p className="mt-3 rounded-ui border border-dashed border-ink/20 bg-paper px-4 py-4 text-sm text-muted">
                {dict.staff.noBookings}
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {searchState.customer.bookings.map((b) => (
                  <li key={b.id} className="rounded-ui border border-line bg-white px-4 py-3.5 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-ink">{b.service_name}</span>
                      <span className="text-xs text-muted tnum" dir="ltr">
                        {new Date(b.starts_at).toLocaleString(locale === "ar" ? "ar-TN" : "fr-TN", {
                          hour: "2-digit",
                          minute: "2-digit",
                          day: "2-digit",
                          month: "2-digit",
                          timeZone: "Africa/Tunis",
                        })}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {b.status === "pending" || b.status === "confirmed" ? (
                        <form action={startAction}>
                          <input type="hidden" name="bookingId" value={b.id} />
                          <input type="hidden" name="locale" value={locale} />
                          <button type="submit" disabled={startPending} className="btn btn-primary btn-sm !min-h-9">
                            {dict.staff.start}
                          </button>
                        </form>
                      ) : null}
                      {b.status === "in_progress" ? (
                        <form action={finishAction}>
                          <input type="hidden" name="bookingId" value={b.id} />
                          <input type="hidden" name="locale" value={locale} />
                          <button type="submit" disabled={finishPending} className="btn btn-primary btn-sm !min-h-9">
                            {dict.staff.finished}
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      ) : null}

      {[startState, finishState, voidState].filter((s) => s.message).map((s, i) => (
        <p
          key={i}
          role="status"
          aria-live="polite"
          className={`rounded-ui border px-4 py-3 text-sm font-medium ${
            s.ok
              ? "border-emerald-700/25 bg-emerald-50 text-emerald-800"
              : "border-red-700/25 bg-red-50 text-red-800"
          }`}
        >
          {s.message}
        </p>
      ))}

      <details className="rounded-ui border border-line bg-paper p-4">
        <summary className="cursor-pointer text-sm font-bold text-ink">{dict.staff.voidTitle}</summary>
        <form action={voidAction} className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <label htmlFor="washId" className="sr-only">{dict.staff.voidPlaceholder}</label>
          <input
            id="washId"
            name="washId"
            placeholder={dict.staff.voidPlaceholder}
            className="field flex-1"
          />
          <input type="hidden" name="locale" value={locale} />
          <button type="submit" disabled={voidPending} className="btn btn-outline sm:w-auto">
            {dict.staff.void}
          </button>
        </form>
      </details>
    </div>
  );
}
