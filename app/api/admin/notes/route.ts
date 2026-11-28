import { NextRequest, NextResponse } from "next/server";
import { getAllNotes, getPendingNotes } from "@/lib/notes-store";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  getClientIp,
  peekRateLimit,
  recordRateLimitHit,
} from "@/lib/rate-limit";

const FAIL_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 10;

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const failKey = `admin-api-fail:${ip}`;
  const failStatus = peekRateLimit(failKey, MAX_FAILS, FAIL_WINDOW_MS);
  if (!failStatus.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan tidak sah." },
      {
        status: 429,
        headers: { "Retry-After": String(failStatus.retryAfterSec) },
      }
    );
  }

  if (!isAdminAuthorized(req)) {
    recordRateLimitHit(failKey, FAIL_WINDOW_MS);
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const onlyPending = req.nextUrl.searchParams.get("pending") === "true";
    const notes = onlyPending ? await getPendingNotes() : await getAllNotes();
    return NextResponse.json({ notes });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal mengambil catatan." },
      { status: 500 }
    );
  }
}
