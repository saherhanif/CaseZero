import { Router } from "express";

import {
  interrogate,
  getInterrogation
} from "../controllers/interrogation.controller";

const router = Router();

router.post("/:gameId/:suspectId", interrogate);

router.get("/:gameId/:suspectId", getInterrogation);

export default router;