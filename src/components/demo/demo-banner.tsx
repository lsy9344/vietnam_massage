"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { DEMO_BRAND_NAME, DEMO_PRESETS, type DemoPreset, type DemoPresetKey } from "@/lib/demo-mode";
import type { Role } from "@/lib/authorization";
import { createTranslator } from "@/lib/i18n";
import { localeCookieAssignment, localeLabels, locales, type Locale } from "@/lib/i18n/config";
import { cn } from "@/lib/utils";
import { clockCodeMinuteNow, computeClockInCode, selectClockCodeDaySecret } from "@/modules/therapists/therapist-clock-code";
import type { ClockCodeDisplayKeys } from "@/modules/therapists/therapist-clock-code-service";

function presetByKey(key: DemoPresetKey): DemoPreset {
  return DEMO_PRESETS.find((preset) => preset.key === key)!;
}

export function DemoBanner({
  role,
  locale,
  clockCodeKeys
}: {
  role: Role;
  locale: Locale;
  clockCodeKeys?: ClockCodeDisplayKeys | null;
}) {
  const router = useRouter();
  const t = createTranslator(locale);
  const [switchingKey, setSwitchingKey] = useState<DemoPresetKey | null>(null);
  const [isLocalePending, startLocaleTransition] = useTransition();
  const [liveClockCode, setLiveClockCode] = useState<string | null>(null);
  const keysRef = useRef(clockCodeKeys ?? null);
  keysRef.current = clockCodeKeys ?? null;

  useEffect(() => {
    if (!clockCodeKeys) return;
    let lastMinuteKey = "";
    let cancelled = false;

    async function tick() {
      const keys = keysRef.current;
      if (!keys) return;
      const minute = clockCodeMinuteNow();
      const minuteKey = `${minute.calendarDate}:${minute.minuteOfDay}`;
      if (minuteKey === lastMinuteKey) return;
      lastMinuteKey = minuteKey;

      const daySecretHex = selectClockCodeDaySecret(keys, minute.calendarDate);
      if (daySecretHex === null) {
        if (!cancelled) setLiveClockCode(null);
        return;
      }

      const next = await computeClockInCode(daySecretHex, minute.minuteOfDay);
      if (!cancelled) setLiveClockCode(next);
    }

    void tick();
    const interval = setInterval(tick, 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [clockCodeKeys]);

  async function switchRole(key: DemoPresetKey) {
    if (switchingKey !== null) return;
    const preset = presetByKey(key);
    setSwitchingKey(key);
    try {
      const result = await signIn("credentials", {
        identity: preset.accountId,
        password: preset.password,
        callbackUrl: preset.landingPath,
        redirect: false
      });
      if (result?.ok) {
        window.location.assign(preset.landingPath);
        return;
      }
      setSwitchingKey(null);
    } catch {
      setSwitchingKey(null);
    }
  }

  function selectLocale(next: Locale) {
    if (next === locale) return;
    document.cookie = localeCookieAssignment(next);
    startLocaleTransition(() => {
      router.refresh();
    });
  }

  const switchButtons: Array<{ key: DemoPresetKey; label: string; active: boolean }> = [
    { key: "admin", label: t("demo.bar.switchToAdmin"), active: role === "administrator" },
    { key: "counter", label: t("demo.bar.switchToCounter"), active: role === "counter" },
    { key: "therapist", label: t("demo.bar.switchToTherapist"), active: role === "therapist" }
  ];

  return (
    <aside aria-label={t("demo.bar.aria")} className="border-b border-border bg-surface-float px-3 py-2 text-foreground min-[840px]:px-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-7 items-center rounded-full bg-brand px-2.5 text-xs font-semibold text-brand-foreground">
          {DEMO_BRAND_NAME} · {t("demo.bar.badge")}
        </span>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t("demo.bar.aria")}>
          {switchButtons.map((item) => (
            <button
              aria-pressed={item.active}
              className={cn(
                "min-h-11 rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:opacity-60 min-[600px]:text-sm",
                item.active
                  ? "bg-brand text-brand-foreground"
                  : "border border-border bg-surface text-foreground hover:bg-readonly"
              )}
              disabled={switchingKey !== null}
              key={item.key}
              onClick={() => void switchRole(item.key)}
              type="button"
            >
              {switchingKey === item.key ? t("demo.bar.switching") : item.label}
            </button>
          ))}

          {role === "administrator" || role === "counter" ? (
            <Link
              className="inline-flex min-h-11 items-center rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-readonly focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary min-[600px]:text-sm"
              href="/tv"
            >
              {t("demo.bar.openTv")}
            </Link>
          ) : null}
        </div>

        {role === "therapist" && clockCodeKeys ? (
          <div className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-surface px-3.5 text-xs font-semibold text-foreground">
            <span className="text-muted">{t("demo.bar.clockCodeHint")}</span>
            <span className="text-sm font-bold tracking-[0.15em] tabular-nums" data-testid="demo-clock-code-hint">
              {liveClockCode ?? "····"}
            </span>
          </div>
        ) : null}

        <div className="ml-auto inline-flex items-center gap-1" role="group" aria-label={t("locale.switch.aria")}>
          {locales.map((loc) => {
            const active = loc === locale;
            return (
              <button
                aria-pressed={active}
                className={cn(
                  "min-h-11 rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-secondary disabled:opacity-60",
                  active
                    ? "bg-brand text-brand-foreground"
                    : "border border-border bg-surface text-muted hover:bg-readonly hover:text-foreground"
                )}
                disabled={isLocalePending}
                key={loc}
                onClick={() => selectLocale(loc)}
                type="button"
              >
                {localeLabels[loc]}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
