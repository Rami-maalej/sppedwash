import "server-only";
import { z } from "zod";

const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SMS_PROVIDER: z.enum(["console", "android_gateway"]).default("console"),
  SMS_GATE_URL: z.string().url().optional(),
  SMS_GATEWAY_URL: z.string().url().optional(),
  SMS_GATE_USERNAME: z.string().min(1).optional(),
  SMS_GATEWAY_USERNAME: z.string().min(1).optional(),
  SMS_GATE_PASSWORD: z.string().min(1).optional(),
  SMS_GATEWAY_PASSWORD: z.string().min(1).optional(),
  SMS_GATE_DEVICE_ID: z.string().min(1).optional(),
  SMS_GATE_WEBHOOK_SECRET: z.string().min(1).optional(),
  SEND_SMS_HOOK_SECRET: z.string().min(1).optional(),
  SMS_ALLOW_UNAUTHED_TEST: z.enum(["true", "false"]).optional(),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

export type ServerEnv = z.infer<typeof serverSchema>;

function formatIssues(issues: z.ZodIssue[]): string {
  return issues.map((issue) => `- ${issue.path.join(".")}: ${issue.message}`).join("\n");
}

export function getServerEnv(): ServerEnv {
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    throw new Error(`Invalid environment variables:\n${formatIssues(parsed.error.issues)}`);
  }
  return parsed.data;
}

export function getSmsConfig() {
  const env = process.env;
  return {
    provider: env.SMS_PROVIDER === "android_gateway" ? ("android_gateway" as const) : ("console" as const),
    url: env.SMS_GATE_URL ?? env.SMS_GATEWAY_URL,
    username: env.SMS_GATE_USERNAME ?? env.SMS_GATEWAY_USERNAME,
    password: env.SMS_GATE_PASSWORD ?? env.SMS_GATEWAY_PASSWORD,
    deviceId: env.SMS_GATE_DEVICE_ID,
    webhookSecret: env.SMS_GATE_WEBHOOK_SECRET,
    allowUnauthedTest: env.SMS_ALLOW_UNAUTHED_TEST === "true" && env.NODE_ENV !== "production",
  };
}

const publicSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
});

export type PublicEnv = z.infer<typeof publicSchema>;

export function getPublicEnv(): PublicEnv {
  const parsed = publicSchema.safeParse({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  });
  if (!parsed.success) {
    throw new Error(`Invalid public environment variables:\n${formatIssues(parsed.error.issues)}`);
  }
  return parsed.data;
}
