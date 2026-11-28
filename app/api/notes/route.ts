import { NextRequest, NextResponse } from "next/server";
import {
  addNote,
  getApprovedNotes,
  MAX_CHARS,
  MAX_NAME_CHARS,
  sanitizeMessageText,
} from "@/lib/notes-store";
import {
  checkRateLimit,
  getClientIp,
  readBoundedJson,
  verifySameOrigin,
} from "@/lib/rate-limit";

const GET_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_GETS_PER_WINDOW = 60;

const POST_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_POSTS_PER_WINDOW = 4;

export async function GET(req: NextRequest) {
  const ip = getClientIp(req);
  const limitStatus = checkRateLimit(
    `notes-get:${ip}`,
    MAX_GETS_PER_WINDOW,
    GET_WINDOW_MS
  );
  if (!limitStatus.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan. Coba lagi sebentar." },
      {
        status: 429,
        headers: { "Retry-After": String(limitStatus.retryAfterSec) },
      }
    );
  }

  try {
    const notes = await getApprovedNotes();
    return NextResponse.json({ notes });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal mengambil catatan." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return NextResponse.json(
      { error: "Permintaan ditolak." },
      { status: 403 }
    );
  }

  const parsed = await readBoundedJson<{
    name?: unknown;
    message?: unknown;
    website?: unknown;
  }>(req, 4096);

  if (!parsed.ok) {
    return NextResponse.json(
      { error: parsed.error },
      { status: parsed.status }
    );
  }

  const body = parsed.data;

  // Silently drop automated submissions that fill the hidden honeypot field.
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true }, { status: 201 });
  }

  const rawMessage = typeof body.message === "string" ? body.message : "";
  const rawName = typeof body.name === "string" ? body.name : "";

  const cleanedMessage = sanitizeMessageText(rawMessage);
  if (!cleanedMessage) {
    return NextResponse.json(
      { error: "Pesan tidak boleh kosong." },
      { status: 400 }
    );
  }

  if (rawMessage.trim().length > MAX_CHARS) {
    return NextResponse.json(
      { error: `Pesan maksimal ${MAX_CHARS} karakter.` },
      { status: 400 }
    );
  }

  if (rawName.trim().length > MAX_NAME_CHARS) {
    return NextResponse.json(
      { error: `Nama panggilan maksimal ${MAX_NAME_CHARS} karakter.` },
      { status: 400 }
    );
  }

  // Check rate limit after basic validation so accidental empty clicks do not consume quota.
  const ip = getClientIp(req);
  const limitStatus = checkRateLimit(
    `notes-post:${ip}`,
    MAX_POSTS_PER_WINDOW,
    POST_WINDOW_MS
  );
  if (!limitStatus.allowed) {
    return NextResponse.json(
      {
        error:
          "Kamu baru saja mengirim beberapa pesan. Tunggu beberapa menit sebelum mengirim lagi.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(limitStatus.retryAfterSec) },
      }
    );
  }

  try {
    const note = await addNote(rawName, cleanedMessage);
    return NextResponse.json({ note }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Gagal menyimpan pesan." },
      { status: 500 }
    );
  }
}
