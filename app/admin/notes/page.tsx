"use client";

import { useEffect, useId, useState } from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  Clock,
  Inbox,
  Loader2,
  Lock,
  LogOut,
  Pencil,
  RefreshCw,
  Save,
  Search,
  SearchX,
  Trash2,
  X,
} from "lucide-react";

// Keep in sync with MAX_CHARS and MAX_NAME_CHARS in lib/notes-store.ts (server-only module).
const MAX_CHARS = 140;
const MAX_NAME_CHARS = 40;

interface AdminNote {
  id: string;
  name: string;
  message: string;
  createdAt: number;
  pending: boolean;
}

function matchesQuery(note: AdminNote, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return note.message.toLowerCase().includes(q) || note.name.toLowerCase().includes(q);
}

function highlightMatch(text: string, query: string): React.ReactNode {
  const trimmed = query.trim();
  if (!trimmed) return text;
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${escaped})`, "gi"));
  return parts.map((part, i) =>
    part.toLowerCase() === trimmed.toLowerCase() ? (
      <mark key={i} className="bg-[#F6DFA0] text-[#1C1917] rounded-xs px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export default function AdminNotesPage() {
  const [key, setKey] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [notes, setNotes] = useState<AdminNote[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [pendingSearch, setPendingSearch] = useState("");
  const [approvedSearch, setApprovedSearch] = useState("");

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [confirmingDeleteId, setConfirmingDeleteId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/session", { credentials: "same-origin" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.authenticated) {
          setAuthenticated(true);
        }
      })
      .catch(() => {
        // Stay on login view if session check fails.
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authenticated) loadNotes();
  }, [authenticated]);

  async function loadNotes() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/notes", {
        credentials: "same-origin",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        setAuthError("Sesi berakhir. Silakan masuk kembali.");
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Gagal memuat data.");
      }
      const data = await res.json();
      setNotes(data.notes ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleKeySubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!key.trim() || authSubmitting) return;
    setAuthSubmitting(true);
    setAuthError("");

    try {
      const res = await fetch("/api/admin/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setAuthError(data?.error || "Gagal masuk sebagai admin.");
        return;
      }
      setKey("");
      setAuthenticated(true);
    } catch {
      setAuthError("Gagal terhubung ke server. Coba lagi sebentar.");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    try {
      await fetch("/api/admin/session", {
        method: "DELETE",
        credentials: "same-origin",
      });
    } finally {
      setAuthenticated(false);
      setNotes([]);
      setKey("");
    }
  }

  async function handleApprove(id: string) {
    setError("");
    try {
      const res = await fetch(`/api/admin/notes/${id}`, {
        method: "PATCH",
        credentials: "same-origin",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Gagal menyetujui pesan.");
      }
      setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, pending: false } : n)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    }
  }

  async function handleDelete(id: string) {
    setError("");
    try {
      const res = await fetch(`/api/admin/notes/${id}`, {
        method: "DELETE",
        credentials: "same-origin",
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Gagal menghapus pesan.");
      }
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    }
  }

  async function confirmDelete(id: string) {
    await handleDelete(id);
    setConfirmingDeleteId(null);
  }

  function startEdit(note: AdminNote) {
    setError("");
    setEditingId(note.id);
    setEditName(note.name);
    setEditMessage(note.message);
  }

  function cancelEdit() {
    setEditingId(null);
  }

  async function saveEdit(id: string) {
    if (!editMessage.trim()) return;
    setEditSaving(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/notes/${id}`, {
        method: "PATCH",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, message: editMessage }),
      });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Gagal menyimpan perubahan.");
      }
      const data = await res.json();
      setNotes((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, name: data.note.name, message: data.note.message } : n
        )
      );
      setEditingId(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
    } finally {
      setEditSaving(false);
    }
  }

  if (checkingSession) {
    return (
      <main className="min-h-screen bg-[#FAF6EF] flex items-center justify-center px-4">
        <div role="status" className="flex items-center gap-2.5 font-sans text-sm text-[#5C5044]">
          <Loader2 className="w-4 h-4 animate-spin text-[#A84B2E]" aria-hidden="true" />
          <span>Memeriksa sesi admin...</span>
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="min-h-screen bg-[#FAF6EF] flex items-center justify-center px-4">
        <div className="w-full max-w-sm bg-white rounded-xl shadow-sm border border-[#E2D7C6] p-8">
          <div className="w-11 h-11 rounded-full bg-[#F6F0E6] flex items-center justify-center mb-4">
            <Lock className="w-5 h-5 text-[#A84B2E]" strokeWidth={2} aria-hidden="true" />
          </div>
          <h1 className="font-heading text-xl font-bold text-[#1C1917] mb-1">
            Masuk sebagai admin
          </h1>
          <p className="font-sans text-sm text-[#5C5044] mb-6">
            Panel moderasi pesan Dinding Kenangan.
          </p>
          {authError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg bg-[#FBEAE8] border border-[#E5B4AE] text-[#9B1C1C] px-3.5 py-2.5 text-sm font-sans mb-4"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={2} aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}
          <form onSubmit={handleKeySubmit} className="flex flex-col gap-3">
            <div>
              <label
                htmlFor="admin-key-input"
                className="block font-sans text-sm font-semibold text-[#3D352E] mb-1.5"
              >
                Admin key
              </label>
              <input
                id="admin-key-input"
                type="password"
                autoComplete="current-password"
                value={key}
                onChange={(e) => {
                  setKey(e.target.value);
                  if (authError) setAuthError("");
                }}
                placeholder="Masukkan admin key"
                autoFocus
                required
                className="w-full min-h-11 px-3.5 py-2.5 rounded-lg border border-[#D4C5B0] bg-[#FDFBF7] font-sans text-base sm:text-sm text-[#1C1917] placeholder:text-[#6B6055] focus:border-[#A84B2E] transition-colors"
              />
            </div>
            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full min-h-11 py-2.5 rounded-lg bg-[#A84B2E] text-[#FDFBF7] font-sans text-sm font-semibold hover:bg-[#8E3D24] active:bg-[#7A331D] transition-colors disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {authSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{authSubmitting ? "Memverifikasi..." : "Masuk"}</span>
            </button>
          </form>
        </div>
      </main>
    );
  }

  const pendingNotes = notes.filter((n) => n.pending);
  const approvedNotes = notes.filter((n) => !n.pending);
  const filteredPending = pendingNotes.filter((n) => matchesQuery(n, pendingSearch));
  const filteredApproved = approvedNotes.filter((n) => matchesQuery(n, approvedSearch));

  return (
    <main className="min-h-screen py-10 px-4 sm:px-6 bg-[#FAF6EF]">
      <div className="max-w-2xl mx-auto">
        <header className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-full bg-[#F6F0E6] border border-[#E2D7C6] flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5 text-[#A84B2E]" strokeWidth={2} aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold text-[#1C1917] tracking-tight">
                Tinjau Kenangan
              </h1>
              <p className="font-sans text-sm text-[#5C5044] mt-1">
                Setujui, edit, atau hapus pesan sebelum maupun sesudah tampil di papan publik.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={loadNotes}
              disabled={loading}
              className="inline-flex items-center gap-1.5 min-h-11 px-3.5 py-2 rounded-lg border border-[#D4C5B0] bg-white font-sans text-sm font-medium text-[#3D352E] hover:text-[#A84B2E] hover:border-[#A84B2E] transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} strokeWidth={2} aria-hidden="true" />
              <span>Muat ulang</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 min-h-11 px-3.5 py-2 rounded-lg border border-[#D4C5B0] bg-white font-sans text-sm font-medium text-[#3D352E] hover:text-[#9B1C1C] hover:border-[#9B1C1C] transition-colors"
            >
              <LogOut className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </header>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="flex items-center gap-3 bg-white rounded-xl border border-[#E2D7C6] px-4 py-3">
            <div className="w-9 h-9 rounded-lg bg-[#FBEDE3] flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4 text-[#A84B2E]" strokeWidth={2} aria-hidden="true" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-[#1C1917] leading-none tabular-nums">
                {pendingNotes.length}
              </p>
              <p className="font-sans text-xs text-[#5C5044] mt-1">Menunggu</p>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white rounded-xl border border-[#E2D7C6] px-4 py-3">
            <div className="w-9 h-9 rounded-lg bg-[#E9F0EA] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 text-[#2D6A4F]" strokeWidth={2} aria-hidden="true" />
            </div>
            <div>
              <p className="font-heading text-lg font-bold text-[#1C1917] leading-none tabular-nums">
                {approvedNotes.length}
              </p>
              <p className="font-sans text-xs text-[#5C5044] mt-1">Tampil di papan</p>
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-lg bg-[#FBEAE8] border border-[#E5B4AE] text-[#9B1C1C] px-4 py-3 text-sm font-sans mb-6"
          >
            <AlertCircle className="w-4 h-4 shrink-0" strokeWidth={2} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {loading && (
          <div role="status" className="flex items-center gap-2 text-sm font-sans text-[#5C5044] mb-5">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Memuat pesan...</span>
          </div>
        )}

        <section className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-base font-bold text-[#1C1917]">
                Menunggu Persetujuan
              </h2>
              <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-2 rounded-full bg-[#A84B2E] text-[#FDFBF7] font-sans text-xs font-semibold tabular-nums">
                {pendingNotes.length}
              </span>
            </div>
            <SearchBox
              label="Cari pesan menunggu"
              value={pendingSearch}
              onChange={setPendingSearch}
              placeholder="Cari pesan atau nama..."
            />
          </div>

          {!loading && pendingNotes.length === 0 && (
            <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-[#D4C5B0] bg-white px-4 py-5 font-sans text-sm text-[#5C5044]">
              <Inbox className="w-5 h-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Tidak ada pesan yang menunggu saat ini.</span>
            </div>
          )}

          {!loading && pendingNotes.length > 0 && filteredPending.length === 0 && (
            <EmptySearchState query={pendingSearch} onClear={() => setPendingSearch("")} />
          )}

          <ul className="flex flex-col gap-3">
            {filteredPending.map((note) => (
              <li
                key={note.id}
                className="bg-white rounded-xl border border-[#E2D7C6] shadow-xs px-5 py-4"
              >
                {editingId === note.id ? (
                  <EditForm
                    editMessage={editMessage}
                    editName={editName}
                    editSaving={editSaving}
                    onMessageChange={setEditMessage}
                    onNameChange={setEditName}
                    onCancel={cancelEdit}
                    onSave={() => saveEdit(note.id)}
                  />
                ) : confirmingDeleteId === note.id ? (
                  <ConfirmDelete
                    actionLabel="Tolak"
                    onConfirm={() => confirmDelete(note.id)}
                    onCancel={() => setConfirmingDeleteId(null)}
                  />
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1 rounded-xs bg-[#FBEDE3] text-[#A84B2E] px-2 py-0.5 font-sans text-xs font-semibold">
                        Menunggu
                      </span>
                      <span className="font-sans text-xs text-[#5C5044]">
                        {new Date(note.createdAt).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <p className="font-hand text-xl text-[#1C1917] leading-snug mb-2">
                      {highlightMatch(note.message, pendingSearch)}
                    </p>
                    <p className="font-sans text-xs font-medium text-[#5C5044] mb-3">
                      Dari {highlightMatch(note.name, pendingSearch)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <ActionButton
                        color="#2D6A4F"
                        onClick={() => handleApprove(note.id)}
                        icon={<Check className="w-4 h-4" aria-hidden="true" />}
                      >
                        Setujui
                      </ActionButton>
                      <ActionButton
                        color="#5C5044"
                        onClick={() => startEdit(note)}
                        icon={<Pencil className="w-4 h-4" aria-hidden="true" />}
                      >
                        Edit
                      </ActionButton>
                      <ActionButton
                        color="#9B1C1C"
                        onClick={() => setConfirmingDeleteId(note.id)}
                        icon={<Trash2 className="w-4 h-4" aria-hidden="true" />}
                      >
                        Tolak
                      </ActionButton>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2">
              <h2 className="font-heading text-base font-bold text-[#1C1917]">
                Sudah Tampil di Papan
              </h2>
              <span className="inline-flex items-center justify-center min-w-[1.5rem] h-6 px-2 rounded-full bg-[#2D6A4F] text-[#FDFBF7] font-sans text-xs font-semibold tabular-nums">
                {approvedNotes.length}
              </span>
            </div>
            <SearchBox
              label="Cari pesan yang sudah tampil"
              value={approvedSearch}
              onChange={setApprovedSearch}
              placeholder="Cari pesan atau nama..."
            />
          </div>

          {!loading && approvedNotes.length === 0 && (
            <div className="flex items-center gap-2.5 rounded-lg border border-dashed border-[#D4C5B0] bg-white px-4 py-5 font-sans text-sm text-[#5C5044]">
              <ClipboardList className="w-5 h-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
              <span>Belum ada pesan yang tampil.</span>
            </div>
          )}

          {!loading && approvedNotes.length > 0 && filteredApproved.length === 0 && (
            <EmptySearchState query={approvedSearch} onClear={() => setApprovedSearch("")} />
          )}

          <ul className="flex flex-col gap-3">
            {filteredApproved.map((note) => (
              <li
                key={note.id}
                className="bg-white rounded-xl border border-[#E2D7C6] shadow-xs px-5 py-4"
              >
                {editingId === note.id ? (
                  <EditForm
                    editMessage={editMessage}
                    editName={editName}
                    editSaving={editSaving}
                    onMessageChange={setEditMessage}
                    onNameChange={setEditName}
                    onCancel={cancelEdit}
                    onSave={() => saveEdit(note.id)}
                  />
                ) : confirmingDeleteId === note.id ? (
                  <ConfirmDelete
                    actionLabel="Hapus"
                    onConfirm={() => confirmDelete(note.id)}
                    onCancel={() => setConfirmingDeleteId(null)}
                  />
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="inline-flex items-center gap-1 rounded-xs bg-[#E9F0EA] text-[#2D6A4F] px-2 py-0.5 font-sans text-xs font-semibold">
                        Tampil
                      </span>
                      <span className="font-sans text-xs text-[#5C5044]">
                        {new Date(note.createdAt).toLocaleString("id-ID")}
                      </span>
                    </div>
                    <p className="font-hand text-xl text-[#1C1917] leading-snug mb-2">
                      {highlightMatch(note.message, approvedSearch)}
                    </p>
                    <p className="font-sans text-xs font-medium text-[#5C5044] mb-3">
                      Dari {highlightMatch(note.name, approvedSearch)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <ActionButton
                        color="#5C5044"
                        onClick={() => startEdit(note)}
                        icon={<Pencil className="w-4 h-4" aria-hidden="true" />}
                      >
                        Edit
                      </ActionButton>
                      <ActionButton
                        color="#9B1C1C"
                        onClick={() => setConfirmingDeleteId(note.id)}
                        icon={<Trash2 className="w-4 h-4" aria-hidden="true" />}
                      >
                        Hapus
                      </ActionButton>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

function SearchBox({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  const inputId = useId();
  return (
    <div className="relative w-full sm:w-64">
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <Search
        className="w-4 h-4 text-[#5C5044] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-11 pl-9 pr-11 py-2 rounded-lg border border-[#D4C5B0] bg-white font-sans text-sm text-[#1C1917] placeholder:text-[#6B6055] focus:border-[#A84B2E] transition-colors"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Hapus kata pencarian"
          className="absolute right-0.5 top-1/2 -translate-y-1/2 w-10 h-10 inline-flex items-center justify-center text-[#5C5044] hover:text-[#1C1917] transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function EmptySearchState({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-[#D4C5B0] bg-white px-4 py-6 font-sans text-sm text-[#5C5044] text-center mb-3">
      <SearchX className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
      <span>
        Tidak ada hasil untuk &ldquo;{query}&rdquo;.{" "}
        <button
          type="button"
          onClick={onClear}
          className="min-h-11 px-1 text-[#A84B2E] font-semibold underline underline-offset-4 hover:text-[#8E3D24] transition-colors"
        >
          Hapus pencarian
        </button>
      </span>
    </div>
  );
}

function ConfirmDelete({
  actionLabel,
  onConfirm,
  onCancel,
}: {
  actionLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex items-center gap-2.5 flex-wrap">
      <span className="font-sans text-sm text-[#3D352E]">
        Yakin mau {actionLabel.toLowerCase()} pesan ini?
      </span>
      <button
        type="button"
        onClick={onConfirm}
        className="inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-md bg-[#9B1C1C] text-[#FDFBF7] font-sans text-sm font-medium hover:bg-[#7F1D1D] transition-colors"
      >
        <Trash2 className="w-4 h-4" aria-hidden="true" />
        <span>Ya, {actionLabel}</span>
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-md border border-[#D4C5B0] text-[#3D352E] font-sans text-sm font-medium hover:bg-[#F6F0E6] transition-colors"
      >
        <X className="w-4 h-4" aria-hidden="true" />
        <span>Batal</span>
      </button>
    </div>
  );
}

function ActionButton({
  color,
  icon,
  onClick,
  children,
}: {
  color: string;
  icon: React.ReactNode;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{ backgroundColor: color }}
      className="inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-md text-[#FDFBF7] font-sans text-sm font-medium hover:brightness-110 active:brightness-95 transition-[filter]"
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}

function EditForm({
  editMessage,
  editName,
  editSaving,
  onMessageChange,
  onNameChange,
  onCancel,
  onSave,
}: {
  editMessage: string;
  editName: string;
  editSaving: boolean;
  onMessageChange: (v: string) => void;
  onNameChange: (v: string) => void;
  onCancel: () => void;
  onSave: () => void;
}) {
  const messageId = useId();
  const nameId = useId();
  return (
    <div>
      <label htmlFor={messageId} className="block font-sans text-xs font-semibold text-[#3D352E] mb-1">
        Isi pesan
      </label>
      <textarea
        id={messageId}
        value={editMessage}
        onChange={(e) => {
          if (e.target.value.length <= MAX_CHARS) onMessageChange(e.target.value);
        }}
        rows={3}
        className="w-full px-3 py-2 rounded-md border border-[#D4C5B0] bg-[#FDFBF7] font-sans text-sm text-[#1C1917] resize-none focus:border-[#A84B2E] transition-colors mb-1"
      />
      <div className="text-right font-sans text-xs text-[#5C5044] mb-2.5 tabular-nums">
        {editMessage.length} / {MAX_CHARS}
      </div>
      <label htmlFor={nameId} className="block font-sans text-xs font-semibold text-[#3D352E] mb-1">
        Nama pengirim
      </label>
      <input
        id={nameId}
        type="text"
        maxLength={MAX_NAME_CHARS}
        value={editName}
        onChange={(e) => onNameChange(e.target.value.slice(0, MAX_NAME_CHARS))}
        placeholder="Kosongkan = Anonim"
        className="w-full min-h-11 px-3 py-2 rounded-md border border-[#D4C5B0] bg-[#FDFBF7] font-sans text-sm text-[#1C1917] placeholder:text-[#6B6055] mb-3 focus:border-[#A84B2E] transition-colors"
      />
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onSave}
          disabled={editSaving || !editMessage.trim()}
          className="inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-md bg-[#A84B2E] text-[#FDFBF7] font-sans text-sm font-medium hover:bg-[#8E3D24] transition-colors disabled:opacity-50"
        >
          {editSaving ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{editSaving ? "Menyimpan..." : "Simpan"}</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 min-h-11 px-4 py-2 rounded-md border border-[#D4C5B0] text-[#3D352E] font-sans text-sm font-medium hover:bg-[#F6F0E6] transition-colors"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>Batal</span>
        </button>
      </div>
    </div>
  );
}
