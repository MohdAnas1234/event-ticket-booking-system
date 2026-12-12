
import mongoose from "mongoose";
import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import Event from "../src/models/Event.js";
import Booking from "../src/models/Booking.js";

const mockSession = {
  withTransaction: vi.fn(async (callback: () => Promise<void>) => {
    await callback();
  }),
  endSession: vi.fn(),
};

vi.mock("../src/models/Event.js", () => ({
  default: {
    findOneAndUpdate: vi.fn(),
    updateOne: vi.fn(),
  },
}));

vi.mock("../src/models/Booking.js", () => ({
  default: {
    create: vi.fn(),
    find: vi.fn(),
    findById: vi.fn(),
    findOneAndUpdate: vi.fn(),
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

// Supports populate("event").session(session)
const mockBookingQuery = (booking: any) => ({
  populate: vi.fn().mockReturnThis(),
  session: vi.fn().mockResolvedValue(booking),
});

describe("Booking API", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.spyOn(mongoose, "startSession").mockResolvedValue(
      mockSession as any
    );
  });

  describe("POST /api/events/:id/book", () => {
    it("should allow an authenticated user to book tickets", async () => {
      vi.mocked(Event.findOneAndUpdate).mockResolvedValue({
        _id: "event123",
        ticketPrice: 500,
        availableSeats: 8,
      } as any);

      vi.mocked(Booking.create).mockResolvedValue([
        {
          _id: "booking123",
          tickets: 2,
          totalPrice: 1000,
          status: "confirmed",
        },
      ] as any);

      const response = await request(app)
        .post("/api/events/event123/book")
        .set("Authorization", `Bearer ${createToken()}`)
        .send({ tickets: 2 });

      expect(response.status).toBe(201);
      expect(response.body.booking.totalPrice).toBe(1000);
      expect(response.body.booking.status).toBe("confirmed");
      expect(mongoose.startSession).toHaveBeenCalled();
      expect(mockSession.endSession).toHaveBeenCalled();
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

  describe("GET /api/bookings/me", () => {
    it("should return the logged-in user's bookings", async () => {
      const bookings = [
        {
          _id: "booking123",
          tickets: 2,
          totalPrice: 1000,
          status: "confirmed",
          event: {
            name: "Music Concert",
            venue: "Lucknow",
          },
        },
      ];

      const sortMock = vi.fn().mockResolvedValue(bookings);
      const populateMock = vi.fn().mockReturnValue({
        sort: sortMock,
      });

      vi.mocked(Booking.find).mockReturnValue({
        populate: populateMock,
      } as any);

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${createToken()}`);

      expect(response.status).toBe(200);
      expect(response.body.count).toBe(1);
      expect(response.body.bookings[0].tickets).toBe(2);
      expect(populateMock).toHaveBeenCalledWith("event");
      expect(sortMock).toHaveBeenCalledWith({ bookingDate: -1 });
    });

    it("should return an empty array when the user has no bookings", async () => {
      const sortMock = vi.fn().mockResolvedValue([]);
      const populateMock = vi.fn().mockReturnValue({
        sort: sortMock,
      });

      vi.mocked(Booking.find).mockReturnValue({
        populate: populateMock,
      } as any);

      const response = await request(app)
        .get("/api/bookings/me")
        .set("Authorization", `Bearer ${createToken()}`);

      expect(response.status).toBe(200);
      expect(response.body.count).toBe(0);
      expect(response.body.bookings).toEqual([]);
    });

    it("should reject unauthenticated users", async () => {
      const response = await request(app).get("/api/bookings/me");

      expect(response.status).toBe(401);
    });
  });

  describe("POST /api/bookings/:id/cancel", () => {
    it("should allow the booking owner to cancel", async () => {
      const booking = {
        _id: "booking123",
        user: "user123",
        event: {
          _id: "event123",
          date: new Date("2027-12-25T18:00:00.000Z"),
        },
        tickets: 2,
        status: "confirmed",
      };

      vi.mocked(Booking.findById).mockReturnValue(
        mockBookingQuery(booking) as any
      );

      vi.mocked(Booking.findOneAndUpdate).mockResolvedValue({
        ...booking,
        status: "cancelled",
      } as any);

      vi.mocked(Event.updateOne).mockResolvedValue({
        modifiedCount: 1,
      } as any);

      const response = await request(app)
        .post("/api/bookings/booking123/cancel")
        .set("Authorization", `Bearer ${createToken()}`);

      expect(response.status).toBe(200);
      expect(response.body.booking.status).toBe("cancelled");
      expect(Event.updateOne).toHaveBeenCalled();
      expect(mongoose.startSession).toHaveBeenCalled();
      expect(mockSession.endSession).toHaveBeenCalled();
    });

    it("should reject unauthenticated users", async () => {
      const response = await request(app)
        .post("/api/bookings/booking123/cancel");

      expect(response.status).toBe(401);
    });

    it("should return 404 when the booking does not exist", async () => {
      vi.mocked(Booking.findById).mockReturnValue(
        mockBookingQuery(null) as any
      );

      const response = await request(app)
        .post("/api/bookings/booking123/cancel")
        .set("Authorization", `Bearer ${createToken()}`);

      expect(response.status).toBe(404);
    });

    it("should reject cancellation by another user", async () => {
      const booking = {
        _id: "booking123",
        user: "anotherUser",
        event: {
          _id: "event123",
          date: new Date("2027-12-25T18:00:00.000Z"),
        },
        tickets: 2,
        status: "confirmed",
      };

      vi.mocked(Booking.findById).mockReturnValue(
        mockBookingQuery(booking) as any
      );

      const response = await request(app)
        .post("/api/bookings/booking123/cancel")
        .set("Authorization", `Bearer ${createToken()}`);

      expect(response.status).toBe(403);
    });

    it("should reject cancellation after the event starts", async () => {
      const booking = {
        _id: "booking123",
        user: "user123",
        event: {
          _id: "event123",
          date: new Date("2020-01-01T00:00:00.000Z"),
        },
        tickets: 2,
        status: "confirmed",
      };

      vi.mocked(Booking.findById).mockReturnValue(
        mockBookingQuery(booking) as any
      );

      const response = await request(app)
        .post("/api/bookings/booking123/cancel")
        .set("Authorization", `Bearer ${createToken()}`);

      expect(response.status).toBe(400);
    });

    it("should reject cancelling an already cancelled booking", async () => {
      const booking = {
        _id: "booking123",
        user: "user123",
        event: {
          _id: "event123",
          date: new Date("2027-12-25T18:00:00.000Z"),
        },
        tickets: 2,
        status: "cancelled",
      };

      vi.mocked(Booking.findById).mockReturnValue(
        mockBookingQuery(booking) as any
      );

      const response = await request(app)
        .post("/api/bookings/booking123/cancel")
        .set("Authorization", `Bearer ${createToken()}`);

      expect(response.status).toBe(409);
    });
  });
});
