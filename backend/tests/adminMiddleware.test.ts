
import { describe, it, expect, vi } from "vitest";
import { Response, NextFunction } from "express";
import { AuthRequest } from "../src/middleware/authMiddleware";
import { adminOnly } from "../src/middleware/adminMiddleware";

describe("Admin Middleware", () => {
  it("should allow admin users", () => {
    const req = {
      user: {
        userId: "123",
        role: "admin",
      },
    } as AuthRequest;

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    adminOnly(req, res, next);

    expect(next).toHaveBeenCalled();
  });

  it("should reject normal users", () => {
    const req = {
      user: {
        userId: "456",
        role: "user",
      },
    } as AuthRequest;

    const res = {
      status: vi.fn().mockReturnThis(),
      json: vi.fn(),
    } as unknown as Response;

    const next = vi.fn() as NextFunction;

    adminOnly(req, res, next);

    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });
});
