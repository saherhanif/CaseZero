import type { NotesResponse, CreateNoteResponse, UpdateNotesResponse } from "../types/note.types";

const API_URL = import.meta.env.VITE_API_URL;

export async function getNotes(gameId: string): Promise<NotesResponse> {
  const response = await fetch(`${API_URL}/api/notes/${gameId}`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to retrieve notes");
  }

  return data;
}

export async function createNote(gameId: string, content: string): Promise<CreateNoteResponse> {
  const response = await fetch(`${API_URL}/api/notes/${gameId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ content })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create note");
  }

  return data;
}

export async function updateNote(gameId: string, noteId: string, content: string): Promise<UpdateNotesResponse> {
  const response = await fetch(`${API_URL}/api/notes/${gameId}/${noteId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ content })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update note");
  }

  return data;
}

export async function deleteNote(gameId: string, noteId: string): Promise<UpdateNotesResponse> {
  const response = await fetch(`${API_URL}/api/notes/${gameId}/${noteId}`, {
    method: "DELETE"
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete note");
  }

  return data;
}
