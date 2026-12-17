import "server-only";
import { getSmsConfig } from "@/lib/env";
import { AndroidGatewaySms } from "./android-gateway";
import { ConsoleSms } from "./console";
import type { SmsProvider } from "./types";

export function createSmsProvider(): SmsProvider {
  const config = getSmsConfig();
  if (config.provider === "android_gateway") {
    if (!config.url || !config.username || !config.password) {
      throw new Error(
        "SMS_PROVIDER=android_gateway requires SMS_GATE_URL, SMS_GATE_USERNAME, SMS_GATE_PASSWORD",
      );
    }
    return new AndroidGatewaySms({
      url: config.url,
      username: config.username,
      password: config.password,
      deviceId: config.deviceId,
    });
  }
  return new ConsoleSms();
}
