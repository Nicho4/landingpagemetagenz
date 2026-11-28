import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SEC,
  createAdminSessionToken,
  isAdminAuthorized,
  isHttpsRequest,
  verifyAdminKey,
} from "@/lib/admin-auth";
import {
  checkRateLimit,
  getClientIp,
  peekRateLimit,
  readBoundedJson,
  recordRateLimitHit,
  verifySameOrigin,
} from "@/lib/rate-limit";

const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_FAILED_LOGINS = 5;
const MAX_TOTAL_LOGIN_REQUESTS = 25;

export async function GET(req: NextRequest) {
  return NextResponse.json(
    { authenticated: isAdminAuthorized(req) },
    { headers: { "Cache-Control": "no-store, max-age=0" } }
  );
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

  const ip = getClientIp(req);
  const totalCheck = checkRateLimit(
    `admin-session-total:${ip}`,
    MAX_TOTAL_LOGIN_REQUESTS,
    LOGIN_WINDOW_MS
  );
  if (!totalCheck.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan masuk. Coba lagi dalam ${Math.ceil(totalCheck.retryAfterSec / 60)} menit.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(totalCheck.retryAfterSec) },
      }
    );
  }

  const failBucket = `admin-session-fail:${ip}`;
  const failStatus = peekRateLimit(failBucket, MAX_FAILED_LOGINS, LOGIN_WINDOW_MS);
  if (!failStatus.allowed) {
    return NextResponse.json(
      {
        error: `Terlalu banyak percobaan salah. Coba lagi dalam ${Math.ceil(failStatus.retryAfterSec / 60)} menit.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(failStatus.retryAfterSec) },
      }
    );
  }

  const parsed = await readBoundedJson<{ key?: unknown }>(req, 1024);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  }

  const providedKey = typeof parsed.data.key === "string" ? parsed.data.key : "";
  if (!verifyAdminKey(providedKey)) {
    recordRateLimitHit(failBucket, LOGIN_WINDOW_MS);
    return NextResponse.json({ error: "Admin key salah." }, { status: 401 });
  }

  const token = createAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      { error: "Konfigurasi ADMIN_KEY belum diatur di server." },
      { status: 500 }
    );
  }

  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttpsRequest(req),
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SEC,
  });
  return res;
}

export async function DELETE(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: isHttpsRequest(req),
    path: "/",
    maxAge: 0,
  });
  return res;
}
