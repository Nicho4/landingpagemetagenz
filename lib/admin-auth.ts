import { createHash, createHmac, timingSafeEqual } from "crypto";
import { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "mgz_admin_session";
export const ADMIN_SESSION_TTL_SEC = 60 * 60 * 8; // 8 hours

function sha256Buffer(input: string): Buffer {
  return createHash("sha256").update(input, "utf8").digest();
}

function getSigningKey(adminKey: string): Buffer {
  return createHmac("sha256", adminKey)
    .update("metagenz-admin-session-v1", "utf8")
    .digest();
}

// Hash both sides to fixed 32-byte SHA-256 digests so timingSafeEqual never leaks key length.
export function verifyAdminKey(providedKey: string | null | undefined): boolean {
  const expectedKey = process.env.ADMIN_KEY;
  if (!expectedKey || !providedKey) return false;

  const providedHash = sha256Buffer(providedKey);
  const expectedHash = sha256Buffer(expectedKey);
  return timingSafeEqual(providedHash, expectedHash);
}

export function createAdminSessionToken(): string | null {
  const expectedKey = process.env.ADMIN_KEY;
  if (!expectedKey) return null;

  const expMs = Date.now() + ADMIN_SESSION_TTL_SEC * 1000;
  const payload = `v1.${expMs}`;
  const sig = createHmac("sha256", getSigningKey(expectedKey))
    .update(payload, "utf8")
    .digest("hex");

  return `${payload}.${sig}`;
}

export function verifyAdminSessionToken(token: string | undefined): boolean {
  const expectedKey = process.env.ADMIN_KEY;
  if (!expectedKey || !token) return false;

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;

  const expMs = Number(parts[1]);
  const providedSigHex = parts[2];
  if (!Number.isFinite(expMs) || expMs <= Date.now()) return false;
  if (!/^[0-9a-f]{64}$/i.test(providedSigHex)) return false;

  const payload = `v1.${parts[1]}`;
  const expectedSig = createHmac("sha256", getSigningKey(expectedKey))
    .update(payload, "utf8")
    .digest();
  const providedSig = Buffer.from(providedSigHex, "hex");

  if (providedSig.length !== expectedSig.length) return false;
  return timingSafeEqual(providedSig, expectedSig);
}

export function isHttpsRequest(req: NextRequest): boolean {
  if (req.nextUrl.protocol === "https:") return true;
  const proto = req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  return proto === "https";
}

export function isAdminAuthorized(req: NextRequest): boolean {
  const cookieToken = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  if (verifyAdminSessionToken(cookieToken)) {
    return true;
  }

  const headerKey = req.headers.get("x-admin-key");
  return verifyAdminKey(headerKey);
}
