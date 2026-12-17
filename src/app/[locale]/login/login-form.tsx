"use client";

import { useActionState } from "react";
import { loginAction, type LoginState } from "./actions";

const initial: LoginState = { ok: false, message: "" };

export function LoginForm({ locale, next }: { locale: "fr" | "ar"; next?: string }) {
  const [state, action, pending] = useActionState(loginAction, initial);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="locale" value={locale} />
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div>
        <label className="block text-sm font-medium text-black" htmlFor="phone">{locale === "ar" ? "رقم الهاتف" : "Numéro de téléphone"}</label>
        <input id="phone" name="phone" required pattern="^\+216\d{8}$" placeholder="+21626337185" dir="ltr" className="mt-2 w-full border border-black/20 px-4 py-3 text-sm outline-none focus:border-blue-700" />
      </div>
      <div>
        <label className="block text-sm font-medium text-black" htmlFor="name">{locale === "ar" ? "الاسم (اختياري)" : "Nom (optionnel)"}</label>
        <input id="name" name="name" className="mt-2 w-full border border-black/20 px-4 py-3 text-sm outline-none focus:border-blue-700" />
      </div>
      <button type="submit" disabled={pending} className="inline-flex min-h-11 w-full items-center justify-center bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
        {pending ? "..." : (locale === "ar" ? "دخول" : "Continuer")}
      </button>
      {state.message ? <p className="border border-blue-700 bg-white px-4 py-3 text-sm text-blue-700">{state.message}</p> : null}
    </form>
  );
}
