import { Router } from "express";

import {
  exploreLocation
} from "../controllers/location.controller";

const router = Router();

router.post(
  "/:gameId/:locationId/explore",
  exploreLocation
);

export default router;