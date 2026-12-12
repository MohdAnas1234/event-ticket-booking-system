
import { Router } from "express";
import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
} from "../controllers/eventController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = Router();

router.get("/search", searchEvents);
router.get("/", getUpcomingEvents);
router.post("/", protect, adminOnly, createEvent);

export default router;
