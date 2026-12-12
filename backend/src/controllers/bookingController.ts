import mongoose from "mongoose";
import { Response } from "express";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { AuthRequest } from "../middleware/authMiddleware.js";


export const bookTickets = async (req: AuthRequest, res: Response) => {
  const session = await mongoose.startSession();

  try {
    const { tickets } = req.body;

    if (!Number.isInteger(tickets) || tickets < 1) {
      return res.status(400).json({
        message: "Ticket quantity must be a positive integer.",
      });
    }

    if (!req.user?.userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    let booking: any = null;
    let eventUnavailable = false;

    await session.withTransaction(async () => {
      const event = await Event.findOneAndUpdate(
        {
          _id: req.params.id,
          availableSeats: { $gte: tickets },
          date: { $gt: new Date() },
        },
        {
          $inc: { availableSeats: -tickets },
        },
        {
          new: true,
          session,
        }
      );

      if (!event) {
        eventUnavailable = true;
        return;
      }

      const createdBookings = await Booking.create(
        [
          {
            user: req.user!.userId,
            event: event._id,
            tickets,
            totalPrice: event.ticketPrice * tickets,
            status: "confirmed",
          },
        ],
        { session }
      );

      booking = createdBookings[0];
    });

    if (eventUnavailable) {
      return res.status(409).json({
        message: "Event unavailable or insufficient seats.",
      });
    }

    return res.status(201).json({
      message: "Tickets booked successfully.",
      booking,
    });
  } catch (error) {
    console.error("Booking transaction failed:", error);

    return res.status(500).json({
      message: "Failed to book tickets.",
    });
  } finally {
    await session.endSession();
  }
};





export const getMyBookings = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const bookings = await Booking.find({ user: userId })
      .populate("event")
      .sort({ bookingDate: -1 });

    return res.status(200).json({
      count: bookings.length,
      bookings,
    });
  } catch {
    return res.status(500).json({
      message: "Failed to fetch bookings.",
    });
  }
};




export const cancelBooking = async (
  req: AuthRequest,
  res: Response
) => {
  let session: mongoose.ClientSession | undefined;

  type CancellationResult =
    | "not-found"
    | "forbidden"
    | "already-cancelled"
    | "event-started"
    | "cancelled"
    | "unavailable";

  const outcome: { value: CancellationResult } = {
    value: "unavailable",
  };

  let cancelledBooking: any = null;

  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    session = await mongoose.startSession();
    const activeSession = session;

    await activeSession.withTransaction(async () => {
      const booking = await Booking.findById(req.params.id)
        .populate("event")
        .session(activeSession);

      if (!booking) {
        outcome.value = "not-found";
        return;
      }

      if (String(booking.user) !== userId) {
        outcome.value = "forbidden";
        return;
      }

      if (booking.status !== "confirmed") {
        outcome.value = "already-cancelled";
        return;
      }

      const event = booking.event as any;

      if (!event || new Date(event.date) <= new Date()) {
        outcome.value = "event-started";
        return;
      }

      cancelledBooking = await Booking.findOneAndUpdate(
        {
          _id: req.params.id,
          user: userId,
          status: "confirmed",
        },
        {
          $set: { status: "cancelled" },
        },
        {
          new: true,
          session: activeSession,
        }
      );

      if (!cancelledBooking) {
        outcome.value = "already-cancelled";
        return;
      }

      await Event.updateOne(
        { _id: event._id },
        { $inc: { availableSeats: booking.tickets } },
        { session: activeSession }
      );

      outcome.value = "cancelled";
    });

    switch (outcome.value) {
      case "not-found":
        return res.status(404).json({
          message: "Booking not found.",
        });

      case "forbidden":
        return res.status(403).json({
          message: "You cannot cancel another user's booking.",
        });

      case "already-cancelled":
        return res.status(409).json({
          message: "Booking is already cancelled.",
        });

      case "event-started":
        return res.status(400).json({
          message: "Booking cannot be cancelled after the event starts.",
        });

      case "cancelled":
        return res.status(200).json({
          message: "Booking cancelled successfully.",
          booking: cancelledBooking,
        });

      default:
        return res.status(409).json({
          message: "Booking could not be cancelled.",
        });
    }
  } catch (error) {
    console.error("Cancellation transaction failed:", error);

    return res.status(500).json({
      message: "Failed to cancel booking.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
