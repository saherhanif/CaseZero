import { Router } from "express";

import { getNotes, createNote, updateNote, deleteNote } from "../controllers/note.controller";

const router = Router();

router.get("/:gameId", getNotes);
router.post("/:gameId", createNote);
router.patch("/:gameId/:noteId", updateNote);
router.delete("/:gameId/:noteId", deleteNote);

export default router;
