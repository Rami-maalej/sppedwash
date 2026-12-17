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
    <div className="space-y-8">
      <div className="space-y-3">
        <form action={searchAction} className="flex flex-col gap-3 sm:flex-row">
          <input
            name="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={dict.staff.searchPlaceholder}
            className="flex-1 rounded-none border border-black/20 px-4 py-3 text-sm outline-none focus:border-blue-700"
          />
          <button
            type="submit"
            disabled={searchPending}
            className="inline-flex min-h-11 items-center justify-center rounded-none bg-black px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            {dict.staff.search}
          </button>
        </form>
        <button
          type="button"
          onClick={toggleScan}
          className="inline-flex min-h-11 items-center justify-center rounded-none border border-black/20 px-5 py-3 text-sm font-semibold text-black"
        >
          {scanning ? "Stop scan" : "Scan QR"}
        </button>
        <div id={scannerDivId} className={scanning ? "overflow-hidden rounded-none" : "hidden"} />
      </div>

      {searchState.message ? (
        <p className={`rounded-none px-4 py-3 text-sm ${searchState.ok ? "bg-white text-blue-700 border border-blue-700" : "bg-white text-blue-700 border border-blue-700"}`} role="status">
          {searchState.message === "found" ? dict.staff.found : searchState.message === "notFound" ? dict.staff.notFound : searchState.message}
        </p>
      ) : null}

      {searchState.ok && searchState.customer ? (
        <div className="space-y-4">
          <div className="rounded-none border border-black/15 bg-white p-4">
            <p className="text-sm font-semibold text-black">{dict.staff.customer}: {searchState.customer.full_name || searchState.customer.phone}</p>
            <p className="mt-1 text-sm text-neutral-700">{dict.staff.count}: {searchState.customer.count}/5</p>
            <p className="mt-1 text-xs text-neutral-600" dir="ltr">{searchState.customer.phone}</p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-neutral-600">{dict.staff.bookings} ({dict.staff.today})</h2>
            {searchState.customer.bookings.length === 0 ? (
              <p className="mt-3 text-sm text-neutral-600">{dict.staff.noBookings}</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {searchState.customer.bookings.map((b) => (
                  <li key={b.id} className="rounded-none border border-black/15 bg-white px-4 py-3 text-sm">
                    <div className="font-medium text-black">{b.service_name}</div>
                    <div className="mt-1 text-xs text-neutral-600" dir="ltr">{new Date(b.starts_at).toLocaleString()} · {b.status}</div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {b.status === "pending" || b.status === "confirmed" ? (
                        <form action={startAction}>
                          <input type="hidden" name="bookingId" value={b.id} />
                          <input type="hidden" name="locale" value={locale} />
                          <button type="submit" disabled={startPending} className="inline-flex min-h-9 items-center justify-center rounded-none bg-blue-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
                            {dict.staff.start}
                          </button>
                        </form>
                      ) : null}
                      {b.status === "in_progress" ? (
                        <form action={finishAction}>
                          <input type="hidden" name="bookingId" value={b.id} />
                          <input type="hidden" name="locale" value={locale} />
                          <button type="submit" disabled={finishPending} className="inline-flex min-h-9 items-center justify-center rounded-none bg-blue-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60">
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
        <p key={i} className={`rounded-none px-4 py-3 text-sm ${s.ok ? "bg-white text-blue-700 border border-blue-700" : "bg-white text-blue-700 border border-blue-700"}`} role="status">
          {s.message}
        </p>
      ))}

      <details className="rounded-none border border-black/15 bg-white p-4">
        <summary className="cursor-pointer text-sm font-semibold text-black">Admin: void a wash</summary>
        <form action={voidAction} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input name="washId" placeholder="Wash ID" className="flex-1 rounded-none border border-black/20 px-4 py-3 text-sm" />
          <input type="hidden" name="locale" value={locale} />
          <button type="submit" disabled={voidPending} className="inline-flex min-h-11 items-center justify-center rounded-none border border-blue-700 px-5 py-3 text-sm font-semibold text-blue-700 disabled:opacity-60">
            {dict.staff.void}
          </button>
        </form>
      </details>
    </div>
  );
}
