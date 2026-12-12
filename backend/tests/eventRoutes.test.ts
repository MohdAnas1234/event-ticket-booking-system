
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import Event from "../src/models/Event.js";

vi.mock("../src/models/Event.js", () => ({
  default: {
    create: vi.fn(),
    find: vi.fn(),
  },
}));

const JWT_SECRET = "test-secret-for-event-api";
process.env.JWT_SECRET = JWT_SECRET;

const createToken = (role: "admin" | "user") => {
  return jwt.sign(
    { userId: "test-user-123", role },
    JWT_SECRET
  );
};

const validEvent = {
  name: "Rock Concert",
  eventCode: "ROCK2027",
  venue: "Lucknow Stadium",
  category: "concert",
  date: "2027-12-25T18:00:00.000Z",
  ticketPrice: 500,
  availableSeats: 100,
};

// POST /api/events

describe("POST /api/events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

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

// GET /api/events

describe("GET /api/events", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return upcoming events sorted by date", async () => {
    const upcomingEvents = [
      {
        _id: "event1",
        name: "Concert",
        date: new Date("2027-01-10"),
      },
      {
        _id: "event2",
        name: "Conference",
        date: new Date("2027-02-10"),
      },
    ];

    const sortMock = vi.fn().mockResolvedValue(upcomingEvents);

    vi.mocked(Event.find).mockReturnValue({
      sort: sortMock,
    } as never);

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
    expect(Event.find).toHaveBeenCalled();
    expect(sortMock).toHaveBeenCalledWith({ date: 1 });
  });

  it("should return an empty array when no upcoming events exist", async () => {
    const sortMock = vi.fn().mockResolvedValue([]);

    vi.mocked(Event.find).mockReturnValue({
      sort: sortMock,
    } as never);

    const response = await request(app).get("/api/events");

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });
});
