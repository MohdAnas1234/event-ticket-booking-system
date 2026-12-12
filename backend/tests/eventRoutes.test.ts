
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
    findByIdAndUpdate: vi.fn(),
    findByIdAndDelete: vi.fn(),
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

describe("GET /api/events/search", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should search events by name", async () => {
    const searchResults = [
      { _id: "event1", name: "Rock Concert" },
    ];

    const sortMock = vi.fn().mockResolvedValue(searchResults);

    vi.mocked(Event.find).mockReturnValue({
      sort: sortMock,
    } as never);

    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "Rock" });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);

    expect(Event.find).toHaveBeenCalledWith(
      expect.objectContaining({
        name: expect.any(Object),
      })
    );
  });

  it("should search events by venue", async () => {
    const sortMock = vi.fn().mockResolvedValue([
      { _id: "event2", venue: "Lucknow Stadium" },
    ]);

    vi.mocked(Event.find).mockReturnValue({
      sort: sortMock,
    } as never);

    const response = await request(app)
      .get("/api/events/search")
      .query({ venue: "Lucknow" });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  it("should search events by category", async () => {
    const sortMock = vi.fn().mockResolvedValue([
      { _id: "event3", category: "concert" },
    ]);

    vi.mocked(Event.find).mockReturnValue({
      sort: sortMock,
    } as never);

    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "concert" });

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
  });

  it("should search events by date range", async () => {
    const sortMock = vi.fn().mockResolvedValue([]);

    vi.mocked(Event.find).mockReturnValue({
      sort: sortMock,
    } as never);

    const response = await request(app)
      .get("/api/events/search")
      .query({
        startDate: "2027-01-01",
        endDate: "2027-12-31",
      });

    expect(response.status).toBe(200);
    expect(Event.find).toHaveBeenCalledWith(
      expect.objectContaining({
        date: expect.any(Object),
      })
    );
  });

  it("should search events by ticket price range", async () => {
    const sortMock = vi.fn().mockResolvedValue([]);

    vi.mocked(Event.find).mockReturnValue({
      sort: sortMock,
    } as never);

    const response = await request(app)
      .get("/api/events/search")
      .query({
        minPrice: "100",
        maxPrice: "1000",
      });

    expect(response.status).toBe(200);
    expect(Event.find).toHaveBeenCalledWith(
      expect.objectContaining({
        ticketPrice: expect.any(Object),
      })
    );
  });
});


describe("PUT /api/events/:id", () => {
  it("should allow admin to update an event", async () => {
    const updatedEvent = {
      ...validEvent,
      name: "Updated Concert",
    };

    vi.mocked(Event.findByIdAndUpdate).mockResolvedValue(
      updatedEvent as any
    );

    const response = await request(app)
      .put("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ name: "Updated Concert" });

    expect(response.status).toBe(200);
    expect(response.body.event.name).toBe("Updated Concert");
  });

  it("should reject normal users", async () => {
    const response = await request(app)
      .put("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("user")}`)
      .send({ name: "Updated Concert" });

    expect(response.status).toBe(403);
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app)
      .put("/api/events/event123")
      .send({ name: "Updated Concert" });

    expect(response.status).toBe(401);
  });

  it("should return 404 if event does not exist", async () => {
    vi.mocked(Event.findByIdAndUpdate).mockResolvedValue(null);

    const response = await request(app)
      .put("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ name: "Updated Concert" });

    expect(response.status).toBe(404);
  });
});

describe("DELETE /api/events/:id", () => {
  it("should allow admin to delete an event", async () => {
    vi.mocked(Event.findByIdAndDelete).mockResolvedValue(
      validEvent as any
    );

    const response = await request(app)
      .delete("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("admin")}`);

    expect(response.status).toBe(200);
  });

  it("should reject normal users", async () => {
    const response = await request(app)
      .delete("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("user")}`);

    expect(response.status).toBe(403);
  });

  it("should return 404 if event does not exist", async () => {
    vi.mocked(Event.findByIdAndDelete).mockResolvedValue(null);

    const response = await request(app)
      .delete("/api/events/event123")
      .set("Authorization", `Bearer ${createToken("admin")}`);

    expect(response.status).toBe(404);
  });
});


describe("POST /api/events/:id/add-seats", () => {
  it("should allow admin to add seats", async () => {
    vi.mocked(Event.findByIdAndUpdate).mockResolvedValue({
      ...validEvent,
      availableSeats: 150,
    } as any);

    const response = await request(app)
      .post("/api/events/event123/add-seats")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body.event.availableSeats).toBe(150);
  });

  it("should reject normal users", async () => {
    const response = await request(app)
      .post("/api/events/event123/add-seats")
      .set("Authorization", `Bearer ${createToken("user")}`)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
  });

  it("should reject requests without authentication", async () => {
    const response = await request(app)
      .post("/api/events/event123/add-seats")
      .send({ seats: 50 });

    expect(response.status).toBe(401);
  });

  it("should reject zero or negative seats", async () => {
    const response = await request(app)
      .post("/api/events/event123/add-seats")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ seats: 0 });

    expect(response.status).toBe(400);
  });

  it("should reject non-integer seats", async () => {
    const response = await request(app)
      .post("/api/events/event123/add-seats")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ seats: 2.5 });

    expect(response.status).toBe(400);
  });

  it("should return 404 if event does not exist", async () => {
    vi.mocked(Event.findByIdAndUpdate).mockResolvedValue(null);

    const response = await request(app)
      .post("/api/events/event123/add-seats")
      .set("Authorization", `Bearer ${createToken("admin")}`)
      .send({ seats: 50 });

    expect(response.status).toBe(404);
  });
});
