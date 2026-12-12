
import { Request, Response } from "express";
import Event from "../models/Event.js";

const allowedCategories = [
  "concert",
  "conference",
  "sports",
  "theatre",
  "other",
];

export const createEvent = async (req: Request, res: Response) => {
  try {
    const {
      name,
      eventCode,
      venue,
      category,
      date,
      ticketPrice,
      availableSeats,
    } = req.body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof eventCode !== "string" ||
      !eventCode.trim() ||
      typeof venue !== "string" ||
      !venue.trim() ||
      !allowedCategories.includes(category) ||
      !date ||
      ticketPrice === undefined ||
      availableSeats === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all required event details.",
      });
    }

    const eventDate = new Date(date);

    if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
      return res.status(400).json({
        message: "Event date must be a valid future date.",
      });
    }

    if (
      typeof ticketPrice !== "number" ||
      !Number.isFinite(ticketPrice) ||
      ticketPrice < 0
    ) {
      return res.status(400).json({
        message: "Ticket price must be a valid non-negative number.",
      });
    }

    if (
      !Number.isInteger(availableSeats) ||
      availableSeats < 0
    ) {
      return res.status(400).json({
        message: "Available seats must be a non-negative integer.",
      });
    }

    const event = await Event.create({
      name: name.trim(),
      eventCode: eventCode.trim().toUpperCase(),
      venue: venue.trim(),
      category,
      date: eventDate,
      ticketPrice,
      availableSeats,
    });

    return res.status(201).json({
      message: "Event created successfully.",
      event,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An event with this event code already exists.",
      });
    }

    return res.status(500).json({
      message: "Failed to create event.",
    });
  }
};


export const getUpcomingEvents = async (
  req: Request,
  res: Response
) => {
  try {
    const events = await Event.find({
      date: { $gt: new Date() },
    }).sort({ date: 1 });

    return res.status(200).json({
      count: events.length,
      events,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch upcoming events.",
    });
  }
};

