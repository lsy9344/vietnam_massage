import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findDemoPreset, isDemoMode, isProtectedDemoAccountId } from "@/lib/demo-mode";

describe("demo-mode helpers", () => {
  it("is disabled by default when NEXT_PUBLIC_DEMO_MODE is unset", () => {
    const prev = process.env.NEXT_PUBLIC_DEMO_MODE;
    delete process.env.NEXT_PUBLIC_DEMO_MODE;
    try {
      assert.equal(isDemoMode(), false);
      assert.equal(isProtectedDemoAccountId("demo_admin"), false);
    } finally {
      if (prev !== undefined) process.env.NEXT_PUBLIC_DEMO_MODE = prev;
    }
  });

  it("protects core demo accounts only when demo mode is active", () => {
    const prev = process.env.NEXT_PUBLIC_DEMO_MODE;
    process.env.NEXT_PUBLIC_DEMO_MODE = "true";
    try {
      assert.equal(isDemoMode(), true);
      assert.equal(isProtectedDemoAccountId("demo_admin"), true);
      assert.equal(isProtectedDemoAccountId("DEMO_THERAPIST"), true);
      assert.equal(isProtectedDemoAccountId("thr-009"), false);
    } finally {
      if (prev === undefined) delete process.env.NEXT_PUBLIC_DEMO_MODE;
      else process.env.NEXT_PUBLIC_DEMO_MODE = prev;
    }
  });

  it("resolves demo presets for admin, counter, and therapist links", () => {
    assert.equal(findDemoPreset("admin")?.accountId, "demo_admin");
    assert.equal(findDemoPreset("administrator")?.accountId, "demo_admin");
    assert.equal(findDemoPreset("counter")?.accountId, "demo_counter");
    assert.equal(findDemoPreset("therapist")?.landingPath, "/therapist");
    assert.equal(findDemoPreset("unknown"), null);
  });
});
