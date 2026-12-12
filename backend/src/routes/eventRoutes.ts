import { Router } from "express";

import {
  createEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
  deleteEvent,
  addSeats,
} from "../controllers/eventController.js";

import { protect } from "../middleware/authMiddleware.js";
import { adminOnly } from "../middleware/adminMiddleware.js";
import { bookTickets } from "../controllers/bookingController.js";

const router = Router();

router.get("/search", searchEvents);
router.get("/", getUpcomingEvents);

router.post("/", protect, adminOnly, createEvent);
router.put("/:id", protect, adminOnly, updateEvent);
router.delete("/:id", protect, adminOnly, deleteEvent);
router.post("/:id/add-seats", protect, adminOnly, addSeats);
router.post("/:id/book", protect, bookTickets);

export default router;