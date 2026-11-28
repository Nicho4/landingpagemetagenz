import { NextRequest } from "next/server";

interface BucketEntry {
  timestamps: number[];
  expiresAt: number;
}

const MAX_BUCKETS = 5000;
const store = new Map<string, BucketEntry>();

function pruneStore(now: number) {
  if (store.size < MAX_BUCKETS) return;

  for (const [key, entry] of store.entries()) {
    if (entry.expiresAt <= now) {
      store.delete(key);
    }
  }

  // Evict oldest entries if map is still full under heavy spoofed traffic.
  while (store.size >= MAX_BUCKETS) {
    const oldestKey = store.keys().next().value;
    if (oldestKey === undefined) break;
    store.delete(oldestKey);
  }
}

export function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return "local";
}

export function peekRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = store.get(key);
  if (!entry) return { allowed: true, retryAfterSec: 0 };

  const cutoff = now - windowMs;
  const recent = entry.timestamps.filter((t) => t > cutoff);
  if (recent.length === 0) {
    store.delete(key);
    return { allowed: true, retryAfterSec: 0 };
  }

  entry.timestamps = recent;
  if (recent.length >= limit) {
    const retryAfterMs = Math.max(1000, recent[0] + windowMs - now);
    return {
      allowed: false,
      retryAfterSec: Math.ceil(retryAfterMs / 1000),
    };
  }

  return { allowed: true, retryAfterSec: 0 };
}

export function recordRateLimitHit(key: string, windowMs: number): void {
  const now = Date.now();
  pruneStore(now);

  const cutoff = now - windowMs;
  const existing = store.get(key);
  const recent = existing ? existing.timestamps.filter((t) => t > cutoff) : [];
  recent.push(now);

  store.set(key, {
    timestamps: recent,
    expiresAt: now + windowMs,
  });
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const status = peekRateLimit(key, limit, windowMs);
  if (!status.allowed) return status;

  recordRateLimitHit(key, windowMs);
  return { allowed: true, retryAfterSec: 0 };
}

export function verifySameOrigin(req: NextRequest): boolean {
  const expectedHost =
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host")?.trim() ||
    req.nextUrl.host;

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).host === expectedHost;
    } catch {
      return false;
    }
  }

  // Non-browser API callers using x-admin-key may omit Origin; browser forms/fetch always send Origin on POST/PATCH/DELETE.
  return Boolean(req.headers.get("x-admin-key"));
}

export async function readBoundedJson<T = Record<string, unknown>>(
  req: NextRequest,
  maxBytes = 4096
): Promise<
  | { ok: true; data: T }
  | { ok: false; status: number; error: string }
> {
  const contentLengthHeader = req.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return {
        ok: false,
        status: 413,
        error: "Ukuran data terlalu besar.",
      };
    }
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return { ok: false, status: 400, error: "Format data tidak valid." };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: "Ukuran data terlalu besar.",
    };
  }

  if (!rawText.trim()) {
    return { ok: true, data: {} as T };
  }

  try {
    return { ok: true, data: JSON.parse(rawText) as T };
  } catch {
    return { ok: false, status: 400, error: "Format JSON tidak valid." };
  }
}
