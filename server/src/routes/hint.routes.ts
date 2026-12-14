import { Router } from "express";

import { requestHint } from "../controllers/hint.controller";

const router = Router();

router.post("/:gameId", requestHint);

export default router;
