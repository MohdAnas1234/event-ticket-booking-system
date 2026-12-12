
import { describe, it, expect } from "vitest";
import mongoose from "mongoose";
import Booking from "../src/models/Booking.js";

describe("Booking Model", () => {
  const validBooking = {
    user: new mongoose.Types.ObjectId(),
    event: new mongoose.Types.ObjectId(),
    tickets: 2,
    totalPrice: 1000,
  };

  it("should create a valid booking", async () => {
    const booking = new Booking(validBooking);

    await expect(booking.validate()).resolves.toBeUndefined();
  });

  it("should require a user", async () => {
    const booking = new Booking({
      ...validBooking,
      user: undefined,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should require an event", async () => {
    const booking = new Booking({
      ...validBooking,
      event: undefined,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject tickets less than 1", async () => {
    const booking = new Booking({
      ...validBooking,
      tickets: 0,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject non-integer ticket quantities", async () => {
    const booking = new Booking({
      ...validBooking,
      tickets: 1.5,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should reject negative total price", async () => {
    const booking = new Booking({
      ...validBooking,
      totalPrice: -100,
    });

    await expect(booking.validate()).rejects.toThrow();
  });

  it("should default booking status to confirmed", () => {
    const booking = new Booking(validBooking);

    expect(booking.status).toBe("confirmed");
  });

  it("should accept cancelled status", async () => {
    const booking = new Booking({
      ...validBooking,
      status: "cancelled",
    });

    await expect(booking.validate()).resolves.toBeUndefined();
  });
});
