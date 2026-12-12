
import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app";
import Event from "../src/models/Event";

vi.mock("../src/models/Event", () => ({
  default: {
    create: vi.fn(),
  },
}));

const JWT_SECRET = "test-secret-for-event-api";

process.env.JWT_SECRET = JWT_SECRET;

const createToken = (role: "admin" | "user") => {
  return jwt.sign(
    {
      userId: "test-user-123",
      role,
    },
    JWT_SECRET
  );
};

describe("POST /api/events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const validEvent = {
    name: "Rock Concert",
    eventCode: "ROCK2027",
    venue: "Lucknow Stadium",
    category: "concert",
    date: "2027-12-25T18:00:00.000Z",
    ticketPrice: 500,
    availableSeats: 100,
  };

  it("should allow admin to create an event", async () => {
    const token = createToken("admin");

    vi.mocked(Event.create).mockResolvedValue({
      _id: "event123",
      ...validEvent,
    } as never);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send(validEvent);

    expect(response.status).toBe(201);
    expect(Event.create).toHaveBeenCalled();
  });

  it("should reject normal users", async () => {
    const token = createToken("user");

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send(validEvent);

    expect(response.status).toBe(403);
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(validEvent);

    expect(response.status).toBe(401);
  });

  it("should reject invalid event data", async () => {
    const token = createToken("admin");

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...validEvent,
        name: "",
        ticketPrice: -100,
      });

    expect(response.status).toBe(400);
  });
});
