import { afterEach, describe, expect, it } from "vitest";
import { createSmsProvider } from "@/lib/sms/provider";
import { ConsoleSms } from "@/lib/sms/console";

const ORIGINAL = { ...process.env };

afterEach(() => {
  process.env = { ...ORIGINAL };
});

const base = {
  NEXT_PUBLIC_SUPABASE_URL: "https://example.supabase.co",
  NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon-key",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
};

describe("createSmsProvider", () => {
  it("defaults to ConsoleSms", () => {
    process.env = { ...process.env, ...base };
    delete process.env.SMS_PROVIDER;
    const provider = createSmsProvider();
    expect(provider).toBeInstanceOf(ConsoleSms);
    expect(provider.name).toBe("console");
  });

  it("throws when android_gateway is missing config", () => {
    process.env = { ...process.env, ...base, SMS_PROVIDER: "android_gateway" };
    delete process.env.SMS_GATE_URL;
    delete process.env.SMS_GATE_USERNAME;
    delete process.env.SMS_GATE_PASSWORD;
    expect(() => createSmsProvider()).toThrow(/SMS_GATE_URL/);
  });
});
