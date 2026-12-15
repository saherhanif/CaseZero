import { Router } from "express";

import { submitAccusation, getAccusationResult } from "../controllers/accusation.controller";

const router = Router();

router.post("/:gameId", submitAccusation);
router.get("/:gameId/result", getAccusationResult);

export default router;
