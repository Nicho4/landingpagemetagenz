import { getApprovedNotes } from "@/lib/notes-store";
import { DindingKenanganBoard } from "./DindingKenanganBoard";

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
  pending?: boolean;
}

// Fetch approved notes server-side so guestbook content is included in the initial SSR HTML.
export async function DindingKenangan() {
  let notes: GuestNote[] = [];
  let loadFailed = false;

  try {
    notes = await getApprovedNotes();
  } catch (error) {
    loadFailed = true;
    console.error("Gagal memuat Dinding Kenangan:", error);
  }

  return <DindingKenanganBoard initialNotes={notes} initialLoadFailed={loadFailed} />;
}
