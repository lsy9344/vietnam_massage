import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/demo-mode";
import { resetAndSeedDemoDatabase } from "@/modules/demo/demo-seed-service";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAuthorizedCronRequest(request: Request): boolean {
  const expectedSecret = process.env.CRON_SECRET?.trim();
  if (!expectedSecret) {
    return false;
  }
  const authHeader = request.headers.get("authorization");
  return authHeader === `Bearer ${expectedSecret}`;
}

async function handleReset(request: Request) {
  if (!isDemoMode()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!isAuthorizedCronRequest(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const summary = await resetAndSeedDemoDatabase();
    return NextResponse.json({ ok: true, summary });
  } catch (error) {
    console.error("[demo-reset] failed:", error);
    return NextResponse.json({ ok: false, error: "Demo reset failed" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  return handleReset(request);
}

export async function POST(request: Request) {
  return handleReset(request);
}
