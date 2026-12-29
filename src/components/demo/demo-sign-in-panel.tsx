"use client";

import { useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { SignInForm } from "@/app/(auth)/sign-in/sign-in-form";
import { Button } from "@/components/ui/button";
import { DEMO_PRESETS, findDemoPreset, type DemoPreset, type DemoPresetKey } from "@/lib/demo-mode";
import { isLocale, localeCookieAssignment } from "@/lib/i18n/config";
import { useLocale, useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n";

const PRESET_COPY: Record<DemoPresetKey, { title: MessageKey; desc: MessageKey; primary?: boolean }> = {
  admin: {
    title: "demo.signIn.adminTitle",
    desc: "demo.signIn.adminDesc",
    primary: true
  },
  therapist: {
    title: "demo.signIn.therapistTitle",
    desc: "demo.signIn.therapistDesc"
  },
  counter: {
    title: "demo.signIn.counterTitle",
    desc: "demo.signIn.counterDesc"
  }
};

// 관리자 ERP와 직원 개인사이트를 가장 먼저 보여 콜드메일 방문자가 두 화면을 바로 알아본다.
const ORDERED_PRESETS: readonly DemoPreset[] = [
  DEMO_PRESETS.find((item) => item.key === "admin")!,
  DEMO_PRESETS.find((item) => item.key === "therapist")!,
  DEMO_PRESETS.find((item) => item.key === "counter")!
];

export function DemoSignInPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentLocale = useLocale();
  const t = useT();
  const [busyKey, setBusyKey] = useState<DemoPresetKey | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const autoLoginStarted = useRef(false);

  async function enterPreset(preset: DemoPreset) {
    if (busyKey !== null) return;
    setErrorMessage(null);
    setBusyKey(preset.key);

    try {
      const result = await signIn("credentials", {
        identity: preset.accountId,
        password: preset.password,
        callbackUrl: preset.landingPath,
        redirect: false
      });

      if (!result?.ok) {
        setErrorMessage(t("demo.signIn.error"));
        setBusyKey(null);
        return;
      }

      window.location.assign(preset.landingPath);
    } catch {
      setErrorMessage(t("demo.signIn.error"));
      setBusyKey(null);
    }
  }

  useEffect(() => {
    const langParam = searchParams.get("lang");
    if (langParam && isLocale(langParam) && langParam !== currentLocale) {
      document.cookie = localeCookieAssignment(langParam);
      router.refresh();
    }
  }, [currentLocale, router, searchParams]);

  useEffect(() => {
    if (autoLoginStarted.current) return;
    const requested = findDemoPreset(searchParams.get("demo") ?? searchParams.get("role"));
    if (!requested) return;
    autoLoginStarted.current = true;
    void enterPreset(requested);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex h-7 items-center rounded-full bg-brand px-3 text-xs font-semibold text-brand-foreground">
          {t("demo.signIn.badge")}
        </span>
        <span className="text-xs font-semibold text-muted">{t("demo.signIn.resetNote")}</span>
      </div>

      <div>
        <h1 className="text-xl font-bold lg:text-2xl" id="sign-in-title">
          {t("demo.signIn.title")}
        </h1>
        <p className="mt-2 text-sm text-muted">{t("demo.signIn.description")}</p>
      </div>

      {errorMessage ? (
        <p className="rounded-sm bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <div className="grid gap-3">
        {ORDERED_PRESETS.map((preset) => {
          const copy = PRESET_COPY[preset.key];
          const isThisBusy = busyKey === preset.key;
          return (
            <div
              className="flex flex-col gap-3 rounded-lg border border-border bg-background p-4 min-[600px]:flex-row min-[600px]:items-center min-[600px]:justify-between"
              key={preset.key}
            >
              <div className="min-w-0">
                <p className="text-[0.9375rem] font-semibold text-foreground">{t(copy.title)}</p>
                <p className="mt-1 text-xs text-muted">{t(copy.desc)}</p>
              </div>
              <Button
                className="shrink-0 justify-center"
                disabled={busyKey !== null}
                onClick={() => void enterPreset(preset)}
                type="button"
                variant={copy.primary ? "default" : "secondary"}
              >
                {isThisBusy ? t("demo.signIn.entering") : t("demo.signIn.enter")}
              </Button>
            </div>
          );
        })}
      </div>

      <details className="rounded-md border border-border bg-surface-float px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-muted hover:text-foreground">
          {t("demo.signIn.manualToggle")}
        </summary>
        <div className="pt-2">
          <SignInForm />
        </div>
      </details>
    </div>
  );
}
