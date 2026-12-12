
import { describe, it, expect } from "vitest";
import Event from "../src/models/Event";

describe("Event Model", () => {
  const validEvent = {
    name: "Rock Concert",
    eventCode: "ROCK2027",
    venue: "Lucknow Stadium",
    category: "concert",
    date: new Date("2027-12-25T18:00:00"),
    ticketPrice: 500,
    availableSeats: 100,
  };

  it("should create a valid event", () => {
    const event = new Event(validEvent);

    expect(event.name).toBe("Rock Concert");
    expect(event.eventCode).toBe("ROCK2027");
    expect(event.category).toBe("concert");
  });

  it("should require event name", () => {
    const event = new Event({
      ...validEvent,
      name: "",
    });

    expect(event.validateSync()?.errors.name).toBeDefined();
  });

  it("should require a unique event code", () => {
    const event = new Event({
      ...validEvent,
      eventCode: "",
    });

    expect(event.validateSync()?.errors.eventCode).toBeDefined();
  });

  it("should reject negative ticket prices", () => {
    const event = new Event({
      ...validEvent,
      ticketPrice: -100,
    });

    expect(event.validateSync()?.errors.ticketPrice).toBeDefined();
  });

  it("should reject negative available seats", () => {
    const event = new Event({
      ...validEvent,
      availableSeats: -10,
    });

    expect(event.validateSync()?.errors.availableSeats).toBeDefined();
  });

  it("should reject invalid event categories", () => {
    const event = new Event({
      ...validEvent,
      category: "invalid-category",
    });

    expect(event.validateSync()?.errors.category).toBeDefined();
  });
});
