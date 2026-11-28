import { randomUUID } from "crypto";
import { supabase } from "@/lib/supabase";

export type NoteColor = "cream" | "blush" | "warm";
export type WashiPos = "left" | "center" | "right";
export type Attachment = "washi" | "pin" | "none";

export interface GuestNote {
  id: string;
  name: string;
  message: string;
  colorVariant: NoteColor;
  rotation: number;
  attachment: Attachment;
  attachmentPos: WashiPos;
  attachmentColor: string;
  createdAt: number;
  pending: boolean;
}

export const MAX_CHARS = 140;
export const MAX_NAME_CHARS = 40;

const PUBLIC_LIMIT = 200;
const ADMIN_LIMIT = 500;
const NOTE_COLUMNS =
  "id, name, message, color_variant, rotation, attachment, attachment_pos, attachment_color, created_at, pending";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

interface NoteRow {
  id: string;
  name: string;
  message: string;
  color_variant: NoteColor;
  rotation: number;
  attachment: Attachment;
  attachment_pos: WashiPos;
  attachment_color: string;
  created_at: number;
  pending: boolean;
}

export function isValidNoteId(id: string): boolean {
  return UUID_REGEX.test(id);
}

// Strip non-printable ASCII control characters while preserving normal text, emoji, and newlines.
export function sanitizeMessageText(raw: string): string {
  return raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, MAX_CHARS);
}

export function sanitizeAuthorName(raw: string): string {
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_NAME_CHARS);
  return cleaned || "Anonim";
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function rowToNote(row: NoteRow): GuestNote {
  return {
    id: row.id,
    name: row.name,
    message: row.message,
    colorVariant: row.color_variant,
    rotation: row.rotation,
    attachment: row.attachment,
    attachmentPos: row.attachment_pos,
    attachmentColor: row.attachment_color,
    createdAt: row.created_at,
    pending: row.pending,
  };
}

export async function getApprovedNotes(): Promise<GuestNote[]> {
  const { data, error } = await supabase
    .from("notes")
    .select(NOTE_COLUMNS)
    .eq("pending", false)
    .order("created_at", { ascending: false })
    .limit(PUBLIC_LIMIT);

  if (error) {
    console.error("getApprovedNotes:", error);
    throw new Error("Gagal mengambil catatan.");
  }

  return (data as NoteRow[]).map(rowToNote);
}

export async function getAllNotes(): Promise<GuestNote[]> {
  const { data, error } = await supabase
    .from("notes")
    .select(NOTE_COLUMNS)
    .order("created_at", { ascending: false })
    .limit(ADMIN_LIMIT);

  if (error) {
    console.error("getAllNotes:", error);
    throw new Error("Gagal mengambil catatan.");
  }

  return (data as NoteRow[]).map(rowToNote);
}

export async function getPendingNotes(): Promise<GuestNote[]> {
  const { data, error } = await supabase
    .from("notes")
    .select(NOTE_COLUMNS)
    .eq("pending", true)
    .order("created_at", { ascending: true })
    .limit(ADMIN_LIMIT);

  if (error) {
    console.error("getPendingNotes:", error);
    throw new Error("Gagal mengambil catatan pending.");
  }

  return (data as NoteRow[]).map(rowToNote);
}

export async function addNote(
  rawName: string,
  rawMessage: string
): Promise<GuestNote> {
  const row: NoteRow = {
    id: randomUUID(),
    name: sanitizeAuthorName(rawName),
    message: sanitizeMessageText(rawMessage),
    color_variant: pick<NoteColor>(["cream", "blush", "warm"]),
    rotation: Number(((Math.random() - 0.5) * 6).toFixed(2)),
    attachment: pick<Attachment>(["washi", "washi", "pin", "none"]),
    attachment_pos: pick<WashiPos>(["left", "center", "right"]),
    attachment_color: pick([
      "bg-[#D97757]/25",
      "bg-[#A09080]/30",
      "bg-[#D97757]/15",
    ]),
    created_at: Date.now(),
    pending: true,
  };

  const { data, error } = await supabase
    .from("notes")
    .insert(row)
    .select(NOTE_COLUMNS)
    .single();

  if (error) {
    console.error("addNote:", error);
    throw new Error("Gagal menyimpan catatan.");
  }

  return rowToNote(data as NoteRow);
}

export async function approveNote(id: string): Promise<GuestNote | null> {
  if (!isValidNoteId(id)) return null;

  const { data, error } = await supabase
    .from("notes")
    .update({ pending: false })
    .eq("id", id)
    .select(NOTE_COLUMNS)
    .maybeSingle();

  if (error) {
    console.error("approveNote:", error);
    throw new Error("Gagal menyetujui catatan.");
  }

  if (!data) {
    return null;
  }

  return rowToNote(data as NoteRow);
}

export async function editNote(
  id: string,
  name: string | undefined,
  message: string
): Promise<GuestNote | null> {
  if (!isValidNoteId(id)) return null;

  const updates: {
    message: string;
    name?: string;
  } = {
    message: sanitizeMessageText(message),
  };

  if (name !== undefined) {
    updates.name = sanitizeAuthorName(name);
  }

  const { data, error } = await supabase
    .from("notes")
    .update(updates)
    .eq("id", id)
    .select(NOTE_COLUMNS)
    .maybeSingle();

  if (error) {
    console.error("editNote:", error);
    throw new Error("Gagal mengedit catatan.");
  }

  if (!data) {
    return null;
  }

  return rowToNote(data as NoteRow);
}

export async function deleteNote(id: string): Promise<boolean> {
  if (!isValidNoteId(id)) return false;

  const { data, error } = await supabase
    .from("notes")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) {
    console.error("deleteNote:", error);
    throw new Error("Gagal menghapus catatan.");
  }

  return (data?.length ?? 0) > 0;
}
