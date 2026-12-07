import { Router } from "express";

import {
  startGame,
  getGame
} from "../controllers/game.controller";

const router = Router();

router.post("/start", startGame);

router.get("/:gameId", getGame);

export default router;