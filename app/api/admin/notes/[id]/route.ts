import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import {
  approveNote,
  deleteNote,
  editNote,
  isValidNoteId,
  MAX_CHARS,
  MAX_NAME_CHARS,
  sanitizeMessageText,
} from "@/lib/notes-store";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  getClientIp,
  peekRateLimit,
  readBoundedJson,
  recordRateLimitHit,
  verifySameOrigin,
} from "@/lib/rate-limit";

const FAIL_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 10;

function checkAdminGuard(req: NextRequest): NextResponse | null {
  if (!verifySameOrigin(req)) {
    return NextResponse.json({ error: "Permintaan ditolak." }, { status: 403 });
  }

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

  return null;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = checkAdminGuard(req);
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidNoteId(id)) {
      return NextResponse.json(
        { error: "ID catatan tidak valid." },
        { status: 400 }
      );
    }

    const parsed = await readBoundedJson<{
      name?: unknown;
      message?: unknown;
    }>(req, 4096);
    if (!parsed.ok) {
      return NextResponse.json(
        { error: parsed.error },
        { status: parsed.status }
      );
    }

    const body = parsed.data;

    if (typeof body.message === "string") {
      const cleanedMessage = sanitizeMessageText(body.message);
      const rawName = typeof body.name === "string" ? body.name : undefined;

      if (!cleanedMessage) {
        return NextResponse.json(
          { error: "Pesan tidak boleh kosong." },
          { status: 400 }
        );
      }

      if (body.message.trim().length > MAX_CHARS) {
        return NextResponse.json(
          { error: `Pesan maksimal ${MAX_CHARS} karakter.` },
          { status: 400 }
        );
      }

      if (rawName !== undefined && rawName.trim().length > MAX_NAME_CHARS) {
        return NextResponse.json(
          { error: `Nama maksimal ${MAX_NAME_CHARS} karakter.` },
          { status: 400 }
        );
      }

      const edited = await editNote(id, rawName, cleanedMessage);
      if (!edited) {
        return NextResponse.json(
          { error: "Catatan tidak ditemukan." },
          { status: 404 }
        );
      }

      revalidatePath("/");
      return NextResponse.json({ note: edited });
    }

    const note = await approveNote(id);
    if (!note) {
      return NextResponse.json(
        { error: "Catatan tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ note });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const denied = checkAdminGuard(req);
  if (denied) return denied;

  try {
    const { id } = await params;
    if (!isValidNoteId(id)) {
      return NextResponse.json(
        { error: "ID catatan tidak valid." },
        { status: 400 }
      );
    }

    const ok = await deleteNote(id);
    if (!ok) {
      return NextResponse.json(
        { error: "Catatan tidak ditemukan." },
        { status: 404 }
      );
    }

    revalidatePath("/");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
