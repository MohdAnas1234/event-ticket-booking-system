
import { Response } from "express";
import Event from "../models/Event.js";
import Booking from "../models/Booking.js";
import { AuthRequest } from "../middleware/authMiddleware.js";

export const bookTickets = async (req: AuthRequest, res: Response) => {
  try {
    const { tickets } = req.body;

    if (!Number.isInteger(tickets) || tickets < 1) {
      return res.status(400).json({
        message: "Ticket quantity must be a positive integer.",
      });
    }

    if (!req.user?.userId) {
      return res.status(401).json({ message: "Authentication required." });
    }

    // Atomically reserve seats to prevent overbooking.
    const event = await Event.findOneAndUpdate(
      {
        _id: req.params.id,
        availableSeats: { $gte: tickets },
        date: { $gt: new Date() },
      },
      {
        $inc: { availableSeats: -tickets },
      },
      { new: true }
    );

    if (!event) {
      return res.status(409).json({
        message: "Event unavailable or insufficient seats.",
      });
    }

    try {
      const booking = await Booking.create({
        user: req.user.userId,
        event: event._id,
        tickets,
        totalPrice: event.ticketPrice * tickets,
        status: "confirmed",
      });

      return res.status(201).json({
        message: "Tickets booked successfully.",
        booking,
      });
    } catch (error) {
      // Restore the reserved seats if saving the booking fails.
      await Event.updateOne(
        { _id: event._id },
        { $inc: { availableSeats: tickets } }
      );

      throw error;
    }
  } catch {
    return res.status(500).json({
      message: "Failed to book tickets.",
    });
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
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        message: "Authentication required.",
      });
    }

    const booking = await Booking.findById(req.params.id).populate("event");

    if (!booking) {
      return res.status(404).json({
        message: "Booking not found.",
      });
    }

    if (String(booking.user) !== userId) {
      return res.status(403).json({
        message: "You cannot cancel another user's booking.",
      });
    }

    if (booking.status !== "confirmed") {
      return res.status(409).json({
        message: "Booking is already cancelled.",
      });
    }

    const event = booking.event as any;

    if (!event || new Date(event.date) <= new Date()) {
      return res.status(400).json({
        message: "Booking cannot be cancelled after the event starts.",
      });
    }

    // Atomically change status to prevent duplicate cancellations.
    const cancelledBooking = await Booking.findOneAndUpdate(
      {
        _id: req.params.id,
        user: userId,
        status: "confirmed",
      },
      {
        $set: { status: "cancelled" },
      },
      { new: true }
    );

    if (!cancelledBooking) {
      return res.status(409).json({
        message: "Booking is already cancelled or unavailable.",
      });
    }

    try {
      await Event.updateOne(
        { _id: event._id },
        { $inc: { availableSeats: booking.tickets } }
      );
    } catch (error) {
      // Restore booking status if seat restoration fails.
      await Booking.updateOne(
        { _id: req.params.id, status: "cancelled" },
        { $set: { status: "confirmed" } }
      );
      throw error;
    }

    return res.status(200).json({
      message: "Booking cancelled successfully.",
      booking: cancelledBooking,
    });
  } catch {
    return res.status(500).json({
      message: "Failed to cancel booking.",
    });
  }
};
