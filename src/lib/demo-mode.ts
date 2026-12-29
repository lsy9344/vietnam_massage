import type { Role } from "@/lib/authorization";

export const DEMO_BRAND_NAME = "LOTUS SPA";
export const DEMO_PASSWORD = "DemoSpa!2026";

export type DemoPresetKey = "admin" | "counter" | "therapist";

export type DemoPreset = {
  key: DemoPresetKey;
  accountId: string;
  password: string;
  role: Role;
  landingPath: string;
};

export const DEMO_PRESETS: readonly DemoPreset[] = [
  {
    key: "admin",
    accountId: "demo_admin",
    password: DEMO_PASSWORD,
    role: "administrator",
    landingPath: "/calls"
  },
  {
    key: "counter",
    accountId: "demo_counter",
    password: DEMO_PASSWORD,
    role: "counter",
    landingPath: "/calls"
  },
  {
    key: "therapist",
    accountId: "demo_therapist",
    password: DEMO_PASSWORD,
    role: "therapist",
    landingPath: "/therapist"
  }
] as const;

export const PROTECTED_DEMO_ACCOUNT_IDS = new Set([
  "demo_admin",
  "demo_counter",
  "demo_therapist",
  "demo_mai",
  "demo_ngoc"
]);

export function isDemoMode(): boolean {
  return process.env.NEXT_PUBLIC_DEMO_MODE === "true";
}

export function findDemoPreset(key: string | null | undefined): DemoPreset | null {
  if (!key) return null;
  const normalized = key.trim().toLowerCase();
  if (normalized === "administrator") {
    return DEMO_PRESETS.find((preset) => preset.key === "admin") ?? null;
  }
  return DEMO_PRESETS.find((preset) => preset.key === normalized) ?? null;
}

export function isProtectedDemoAccountId(accountId: string | null | undefined): boolean {
  if (!isDemoMode() || !accountId) return false;
  return PROTECTED_DEMO_ACCOUNT_IDS.has(accountId.trim().toLowerCase());
}
