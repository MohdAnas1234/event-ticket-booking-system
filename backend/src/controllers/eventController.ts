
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


export const searchEvents = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      name,
      venue,
      category,
      startDate,
      endDate,
      minPrice,
      maxPrice,
    } = req.query;

    const filter: Record<string, any> = {
      date: { $gt: new Date() },
    };

    if (name) {
      filter.name = {
        $regex: String(name),
        $options: "i",
      };
    }

    if (venue) {
      filter.venue = {
        $regex: String(venue),
        $options: "i",
      };
    }

    if (category) {
      const allowedCategories = [
        "concert",
        "conference",
        "sports",
        "theatre",
        "other",
      ];

      if (!allowedCategories.includes(String(category))) {
        return res.status(400).json({
          message: "Invalid event category.",
        });
      }

      filter.category = String(category);
    }

    if (startDate || endDate) {
      const dateFilter: Record<string, Date> = {
        $gt: new Date(),
      };

      if (startDate) {
        const start = new Date(String(startDate));

        if (Number.isNaN(start.getTime())) {
          return res.status(400).json({
            message: "Invalid start date.",
          });
        }

        dateFilter.$gte = start;
      }

      if (endDate) {
        const end = new Date(String(endDate));

        if (Number.isNaN(end.getTime())) {
          return res.status(400).json({
            message: "Invalid end date.",
          });
        }

        end.setHours(23, 59, 59, 999);
        dateFilter.$lte = end;
      }

      if (
        startDate &&
        endDate &&
        new Date(String(startDate)) > new Date(String(endDate))
      ) {
        return res.status(400).json({
          message: "Start date cannot be after end date.",
        });
      }

      filter.date = dateFilter;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceFilter: Record<string, number> = {};

      if (minPrice !== undefined) {
        const min = Number(minPrice);

        if (!Number.isFinite(min) || min < 0) {
          return res.status(400).json({
            message: "Invalid minimum price.",
          });
        }

        priceFilter.$gte = min;
      }

      if (maxPrice !== undefined) {
        const max = Number(maxPrice);

        if (!Number.isFinite(max) || max < 0) {
          return res.status(400).json({
            message: "Invalid maximum price.",
          });
        }

        priceFilter.$lte = max;
      }

      if (
        minPrice !== undefined &&
        maxPrice !== undefined &&
        Number(minPrice) > Number(maxPrice)
      ) {
        return res.status(400).json({
          message: "Minimum price cannot exceed maximum price.",
        });
      }

      filter.ticketPrice = priceFilter;
    }

    const events = await Event.find(filter).sort({ date: 1 });

    return res.status(200).json({
      count: events.length,
      events,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to search events.",
    });
  }
};

export const updateEvent = async (req: Request, res: Response) => {
  try {
    const allowedFields = [
      "name",
      "eventCode",
      "venue",
      "category",
      "date",
      "ticketPrice",
      "availableSeats",
    ];

    const updates = Object.keys(req.body);

    if (updates.length === 0 || updates.some(
      (field) => !allowedFields.includes(field)
    )) {
      return res.status(400).json({
        message: "Invalid or empty update data.",
      });
    }

    if (
      req.body.name !== undefined &&
      (typeof req.body.name !== "string" || !req.body.name.trim())
    ) {
      return res.status(400).json({ message: "Invalid event name." });
    }

    if (
      req.body.eventCode !== undefined &&
      (typeof req.body.eventCode !== "string" || !req.body.eventCode.trim())
    ) {
      return res.status(400).json({ message: "Invalid event code." });
    }

    if (
      req.body.venue !== undefined &&
      (typeof req.body.venue !== "string" || !req.body.venue.trim())
    ) {
      return res.status(400).json({ message: "Invalid venue." });
    }

    if (
      req.body.category !== undefined &&
      !["concert", "conference", "sports", "theatre", "other"].includes(
        req.body.category
      )
    ) {
      return res.status(400).json({ message: "Invalid category." });
    }

    if (req.body.date !== undefined) {
      const eventDate = new Date(req.body.date);
      if (Number.isNaN(eventDate.getTime()) || eventDate <= new Date()) {
        return res.status(400).json({ message: "Invalid event date." });
      }
      req.body.date = eventDate;
    }

    if (
      req.body.ticketPrice !== undefined &&
      (!Number.isFinite(req.body.ticketPrice) || req.body.ticketPrice < 0)
    ) {
      return res.status(400).json({ message: "Invalid ticket price." });
    }

    if (
      req.body.availableSeats !== undefined &&
      (!Number.isInteger(req.body.availableSeats) || req.body.availableSeats < 0)
    ) {
      return res.status(400).json({ message: "Invalid available seats." });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    return res.status(200).json({
      message: "Event updated successfully.",
      event,
    });
  } catch (error: any) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Event code already exists." });
    }

    return res.status(500).json({ message: "Failed to update event." });
  }
};

export const deleteEvent = async (req: Request, res: Response) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);

    if (!event) {
      return res.status(404).json({ message: "Event not found." });
    }

    return res.status(200).json({
      message: "Event deleted successfully.",
    });
  } catch {
    return res.status(500).json({ message: "Failed to delete event." });
  }
};


export const addSeats = async (req: Request, res: Response) => {
  try {
    const { seats } = req.body;

    if (!Number.isInteger(seats) || seats <= 0) {
      return res.status(400).json({
        message: "Seats must be a positive integer.",
      });
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { $inc: { availableSeats: seats } },
      { new: true, runValidators: true }
    );

    if (!event) {
      return res.status(404).json({
        message: "Event not found.",
      });
    }

    return res.status(200).json({
      message: "Seats added successfully.",
      event,
    });
  } catch {
    return res.status(500).json({
      message: "Failed to add seats.",
    });
  }
};
