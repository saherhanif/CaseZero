export interface Note {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotesResponse {
  notes: Note[];
}

export interface CreateNoteResponse extends NotesResponse {
  message: string;
  note: Note;
}

export interface UpdateNotesResponse extends NotesResponse {
  message: string;
}
