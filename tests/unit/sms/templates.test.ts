import { describe, expect, it } from "vitest";
import { getSmsTemplatePreview, renderSmsTemplate } from "@/lib/sms/templates";

describe("SMS templates", () => {
  it("renders FR templates", () => {
    expect(renderSmsTemplate("verificationCode", "fr", { code: "123456" })).toContain("123456");
    expect(renderSmsTemplate("bookingConfirmed", "fr", { date: "15/06", time: "10:00" })).toContain("10:00");
    expect(renderSmsTemplate("carReady", "fr", {})).toMatch(/prete/i);
    expect(renderSmsTemplate("freeWashEarned", "fr", {})).toMatch(/offert/i);
  });

  it("renders AR templates", () => {
    expect(renderSmsTemplate("verificationCode", "ar", { code: "123456" })).toContain("123456");
    expect(renderSmsTemplate("bookingConfirmed", "ar", { date: "15/06", time: "10:00" })).toContain("10:00");
    expect(renderSmsTemplate("carReady", "ar", {})).toContain("جاهزة");
    expect(renderSmsTemplate("freeWashEarned", "ar", {})).toContain("مجانية");
  });

  it("keeps templates short (single SMS friendly)", () => {
    const fr = getSmsTemplatePreview("fr");
    const ar = getSmsTemplatePreview("ar");
    for (const value of Object.values(fr)) {
      expect(value.length).toBeLessThanOrEqual(160);
    }
    for (const value of Object.values(ar)) {
      // Arabic UCS-2 SMS segments are smaller; keep very short.
      expect(value.length).toBeLessThanOrEqual(90);
    }
  });
});
