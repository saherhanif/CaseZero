import { Router } from "express";

import {
  collectEvidence,
  getCollectedEvidence
} from "../controllers/evidence.controller";

const router = Router();

router.post(
  "/:gameId/:evidenceId/collect",
  collectEvidence
);

router.get(
  "/:gameId",
  getCollectedEvidence
);

export default router;