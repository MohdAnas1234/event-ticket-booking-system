
import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import Event from "../src/models/Event.js";
import Booking from "../src/models/Booking.js";

vi.mock("../src/models/Event.js", () => ({
  default: {
    findOneAndUpdate: vi.fn(),
    updateOne: vi.fn(),
  },
}));

vi.mock("../src/models/Booking.js", () => ({
  default: {
    create: vi.fn(),
  },
}));

const JWT_SECRET = "test-secret-for-booking-api";
process.env.JWT_SECRET = JWT_SECRET;

const createToken = () =>
  jwt.sign(
    { userId: "user123", role: "user" },
    JWT_SECRET,
    { expiresIn: "1d" }
  );

describe("POST /api/events/:id/book", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should allow an authenticated user to book tickets", async () => {
    vi.mocked(Event.findOneAndUpdate).mockResolvedValue({
      _id: "event123",
      ticketPrice: 500,
      availableSeats: 8,
    } as any);

    vi.mocked(Booking.create).mockResolvedValue({
      _id: "booking123",
      tickets: 2,
      totalPrice: 1000,
      status: "confirmed",
    } as any);

    const response = await request(app)
      .post("/api/events/event123/book")
      .set("Authorization", `Bearer ${createToken()}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body.booking.totalPrice).toBe(1000);
    expect(response.body.booking.status).toBe("confirmed");
  });

  it("should reject unauthenticated users", async () => {
    const response = await request(app)
      .post("/api/events/event123/book")
      .send({ tickets: 2 });

    expect(response.status).toBe(401);
  });

  it("should reject zero tickets", async () => {
    const response = await request(app)
      .post("/api/events/event123/book")
      .set("Authorization", `Bearer ${createToken()}`)
      .send({ tickets: 0 });

    expect(response.status).toBe(400);
  });

  it("should reject non-integer ticket quantities", async () => {
    const response = await request(app)
      .post("/api/events/event123/book")
      .set("Authorization", `Bearer ${createToken()}`)
      .send({ tickets: 1.5 });

    expect(response.status).toBe(400);
  });

  it("should reject booking when the event is unavailable", async () => {
    vi.mocked(Event.findOneAndUpdate).mockResolvedValue(null);

    const response = await request(app)
      .post("/api/events/event123/book")
      .set("Authorization", `Bearer ${createToken()}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(409);
  });
});
