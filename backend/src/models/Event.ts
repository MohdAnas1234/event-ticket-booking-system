
import mongoose, { Schema, Document } from "mongoose";

export type EventCategory =
  | "concert"
  | "conference"
  | "sports"
  | "theatre"
  | "other";

export interface IEvent extends Document {
  name: string;
  eventCode: string;
  venue: string;
  category: EventCategory;
  date: Date;
  ticketPrice: number;
  availableSeats: number;
}

const eventSchema = new Schema<IEvent>(
  {
    name: {
      type: String,
      required: [true, "Event name is required"],
      trim: true,
    },

    eventCode: {
      type: String,
      required: [true, "Event code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },

    venue: {
      type: String,
      required: [true, "Venue is required"],
      trim: true,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["concert", "conference", "sports", "theatre", "other"],
    },

    date: {
      type: Date,
      required: [true, "Event date is required"],
    },

    ticketPrice: {
      type: Number,
      required: [true, "Ticket price is required"],
      min: [0, "Ticket price cannot be negative"],
    },

    availableSeats: {
      type: Number,
      required: [true, "Available seats are required"],
      min: [0, "Available seats cannot be negative"],
      validate: {
        validator: Number.isInteger,
        message: "Available seats must be an integer",
      },
    },
  },
  {
    timestamps: true,
  }
);

const Event = mongoose.model<IEvent>("Event", eventSchema);

export default Event;
