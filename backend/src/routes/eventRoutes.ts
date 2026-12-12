
import { Router } from "express";
import {
  createEvent,
  getUpcomingEvents,
} from "../controllers/eventController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = Router();

router.get("/", getUpcomingEvents);
router.post("/", protect, adminOnly, createEvent);

export default router;
