
import { Router } from "express";
import { createEvent } from "../controllers/eventController.js";
import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";

const router = Router();

router.post("/", protect, adminOnly, createEvent);

export default router;
