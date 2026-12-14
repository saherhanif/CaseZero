import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { NotebookPen, Save, LoaderCircle, X, FileText } from "lucide-react";

import NoteCard from "./NoteCard";

import { getNotes, createNote, updateNote, deleteNote } from "../../services/note.service";

import type { Note } from "../../types/note.types";
import type { GameResponse } from "../../types/game.types";

interface NotebookTabProps {
  game: GameResponse;
  onNotesUpdated: (notes: Note[]) => void;
}

function NotebookTab({ game, onNotesUpdated }: NotebookTabProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [content, setContent] = useState("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const busy = saving || deletingId !== null;
  const readOnly = game.status !== "in_progress";

  useEffect(() => {
    let active = true;

    async function loadNotes() {
      try {
        setLoading(true);
        setError("");

        const data = await getNotes(game.gameId);

        if (!active) return;

        setNotes(data.notes);
        onNotesUpdated(data.notes);
      } catch (error) {
        if (!active) return;

        setError(error instanceof Error ? error.message : "Failed to retrieve notes");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadNotes();

    return () => {
      active = false;
    };
  }, [game.gameId, onNotesUpdated]);

  // Reset the note editor
  function resetEditor() {
    setContent("");
    setEditingNoteId(null);
  }

  // Select a note for editing
  function handleEditNote(note: Note) {
    setEditingNoteId(note.id);
    setContent(note.content);
    setError("");
  }

  // Create or update a note
  async function handleSaveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanContent = content.trim();

    if (!cleanContent || cleanContent.length > 2000 || busy || loading || readOnly) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const data = editingNoteId ? await updateNote(game.gameId, editingNoteId, cleanContent) : await createNote(game.gameId, cleanContent);

      setNotes(data.notes);
      onNotesUpdated(data.notes);

      resetEditor();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to save note");
    } finally {
      setSaving(false);
    }
  }

  // Delete an existing note
  async function handleDeleteNote(noteId: string) {
    if (busy || readOnly) return;

    const confirmed = window.confirm("Are you sure you want to delete this note?");

    if (!confirmed) return;

    try {
      setDeletingId(noteId);
      setError("");

      const data = await deleteNote(game.gameId, noteId);

      setNotes(data.notes);
      onNotesUpdated(data.notes);

      if (editingNoteId === noteId) {
        resetEditor();
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to delete note");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <LoaderCircle size={40} className="animate-spin text-red-500" />

        <p className="text-zinc-400 mt-4">Loading investigation notes...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Notebook header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-black uppercase">Notebook</h2>

          <p className="text-zinc-400 mt-2">Record your observations, theories and suspicious discoveries.</p>
        </div>

        <span className="text-red-500 font-bold">{notes.length} Notes</span>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-950/20 border border-red-900 rounded-lg p-4">
          <p className="text-sm text-red-500">{error}</p>
        </div>
      )}

      {/* Note editor */}
      {!readOnly && (
        <form onSubmit={handleSaveNote} className="bg-zinc-900/50 border border-zinc-800 rounded-lg p-6 space-y-5">
          <div className="flex items-center gap-3 text-red-500">
            <NotebookPen size={22} />

            <h3 className="text-xs tracking-widest">{editingNoteId ? "EDIT INVESTIGATION NOTE" : "NEW INVESTIGATION NOTE"}</h3>
          </div>

          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder="Write your observations, theories or suspicious discoveries here..."
            maxLength={2000}
            disabled={busy}
            rows={5}
            className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-red-700 resize-y disabled:opacity-50"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-zinc-500">{content.length}/2000 characters</span>

            <div className="flex items-center gap-3">
              {editingNoteId && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={resetEditor}
                  className="flex items-center gap-2 text-zinc-400 hover:text-white cursor-pointer disabled:opacity-50">
                  <X size={18} />
                  CANCEL
                </button>
              )}

              <button
                type="submit"
                disabled={busy || !content.trim()}
                className="flex items-center gap-2 border border-red-900 bg-red-950/20 hover:bg-red-950/50 text-red-500 rounded-lg px-5 py-3 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed">
                {saving ? <LoaderCircle size={18} className="animate-spin" /> : <Save size={18} />}

                {saving ? "SAVING..." : editingNoteId ? "UPDATE NOTE" : "SAVE NOTE"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Completed investigation message */}
      {readOnly && <p className="text-sm text-zinc-500">This investigation has ended. Your notebook is read-only.</p>}

      {/* Notes section */}
      <section className="space-y-5">
        <div className="flex items-center gap-3 text-red-500">
          <FileText size={20} />

          <h3 className="text-xs tracking-widest">INVESTIGATION NOTES</h3>
        </div>

        {/* Empty notebook */}
        {notes.length === 0 && !error && (
          <div className="border border-zinc-800 rounded-lg flex flex-col items-center justify-center py-20">
            <NotebookPen size={60} strokeWidth={1} className="text-zinc-600 mb-5" />

            <h3 className="text-xl font-bold uppercase">No notes yet</h3>

            <p className="text-zinc-500 mt-3 text-center">Your investigation observations will appear here.</p>
          </div>
        )}

        {/* Display notes, newest first */}
        <div className="space-y-4">
          {[...notes].reverse().map((note, index) => (
            <NoteCard
              key={note.id}
              note={note}
              index={notes.length - index - 1}
              disabled={busy || readOnly}
              deleting={deletingId === note.id}
              onEdit={() => handleEditNote(note)}
              onDelete={() => handleDeleteNote(note.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

export default NotebookTab;
