import { motion } from "motion/react";
import { FileText, Pencil, Trash2, Clock, LoaderCircle } from "lucide-react";

import type { Note } from "../../types/note.types";

interface NoteCardProps {
  note: Note;
  index: number;
  disabled: boolean;
  deleting: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

function NoteCard({ note, index, disabled, deleting, onEdit, onDelete }: NoteCardProps) {
  const createdDate = new Date(note.createdAt).toLocaleString();

  const wasEdited = new Date(note.updatedAt).getTime() > new Date(note.createdAt).getTime();

  return (
    <motion.article
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900/50 border border-zinc-800 hover:border-red-900 rounded-lg p-6 transition-colors">
      {/* Note header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <FileText size={20} className="text-red-500" />

          <span className="text-xs text-zinc-500 tracking-widest">NOTE #{String(index + 1).padStart(2, "0")}</span>
        </div>

        {/* Note actions */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            disabled={disabled}
            onClick={onEdit}
            title="Edit note"
            className="text-zinc-400 hover:text-white cursor-pointer disabled:opacity-40">
            <Pencil size={18} />
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={onDelete}
            title="Delete note"
            className="text-zinc-400 hover:text-red-500 cursor-pointer disabled:opacity-40">
            {deleting ? <LoaderCircle size={18} className="animate-spin" /> : <Trash2 size={18} />}
          </button>
        </div>
      </div>

      {/* Note content */}
      <p className="text-zinc-300 leading-relaxed whitespace-pre-wrap break-words mb-6">{note.content}</p>

      {/* Note timestamps */}
      <div className="border-t border-zinc-800 pt-4 flex flex-wrap items-center gap-3">
        <Clock size={14} className="text-zinc-500" />

        <span className="text-xs text-zinc-500">Created: {createdDate}</span>

        {wasEdited && <span className="text-xs text-yellow-600">Edited: {new Date(note.updatedAt).toLocaleString()}</span>}
      </div>
    </motion.article>
  );
}

export default NoteCard;
