import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getServerEnv } from "@/lib/env";

const COOKIE = "sw_customer";
const MAX_AGE = 60 * 60 * 24 * 365 * 2; // 2 years

function secret() {
  return getServerEnv().SUPABASE_SERVICE_ROLE_KEY;
}

export function signCustomerId(customerId: string): string {
  const sig = crypto.createHmac("sha256", secret()).update(customerId).digest("hex");
  return `${customerId}.${sig}`;
}

export function verifyCustomerCookie(value: string | undefined): string | null {
  if (!value) return null;
  const [id, sig] = value.split(".");
  if (!id || !sig) return null;
  const expected = crypto.createHmac("sha256", secret()).update(id).digest("hex");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return id;
}

export async function getCustomerIdFromCookie(): Promise<string | null> {
  const store = await cookies();
  return verifyCustomerCookie(store.get(COOKIE)?.value);
}

export async function setCustomerCookie(customerId: string) {
  const store = await cookies();
  store.set(COOKIE, signCustomerId(customerId), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearCustomerCookie() {
  const store = await cookies();
  store.delete(COOKIE);
}

export const customerCookieName = COOKIE;
