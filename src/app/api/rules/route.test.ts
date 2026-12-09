import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the auth module
vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(),
}));

// Mock the prisma module
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    rule: {
      findMany: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

import { GET, POST } from "./route";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const mockedGetSession = getSession as unknown as ReturnType<typeof vi.fn>;
const mockedPrisma = prisma as unknown as {
  user: { findUnique: ReturnType<typeof vi.fn> };
  rule: {
    findMany: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
};

describe("GET /api/rules", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when there is no session", async () => {
    mockedGetSession.mockResolvedValue(null as never);

    const response = await GET();
    expect(response.status).toBe(401);

    const body = await response.json();
    expect(body.error).toBe("Unauthorized");
  });

  it("returns rules array when session exists", async () => {
    const mockRules = [
      { id: "r1", type: "PERCENTAGE", value: 1000, destinationName: "Savings", priority: 0, active: true },
      { id: "r2", type: "FIXED", value: 50000, destinationName: "Family", priority: 1, active: true },
    ];

    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.user.findUnique.mockResolvedValue({ id: "user-1" } as never);
    mockedPrisma.rule.findMany.mockResolvedValue(mockRules as never);

    const response = await GET();
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body).toEqual(mockRules);
  });

  it("returns 404 when user not found in database", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.user.findUnique.mockResolvedValue(null as never);

    const response = await GET();
    expect(response.status).toBe(404);

    const body = await response.json();
    expect(body.error).toBe("User not found");
  });

  it("returns 500 when prisma.findMany throws", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.user.findUnique.mockResolvedValue({ id: "user-1" } as never);
    mockedPrisma.rule.findMany.mockRejectedValue(new Error("DB connection lost"));

    const response = await GET();
    expect(response.status).toBe(500);

    const body = await response.json();
    expect(body.error).toBe("Failed to fetch rules");
  });
});

describe("POST /api/rules", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  function makeRequest(body: unknown): Request {
    return new Request("http://localhost/api/rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  }

  it("returns 400 on invalid JSON body", async () => {
    const request = new Request("http://localhost/api/rules", {
      method: "POST",
      body: "not-json{{{",
    });
    const response = await POST(request);
    expect(response.status).toBe(400);

    const body = await response.json();
    expect(body.error).toBe("Invalid JSON body");
  });

  it("returns 400 when payload fails Zod validation (missing required fields)", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    const request = makeRequest({ type: "FIXED", value: -5 });
    const response = await POST(request);
    expect(response.status).toBe(400);

    const body = await response.json();
    expect(body.error).toBe("Validation failed");
    expect(body.details).toBeDefined();
  });

  it("returns 400 when destinationAccount is not 10 digits", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    const request = makeRequest({
      type: "FIXED",
      value: 50000,
      destinationName: "Test",
      destinationAccount: "123",
      destinationBank: "GTBank",
    });
    const response = await POST(request);
    expect(response.status).toBe(400);

    const body = await response.json();
    expect(body.error).toBe("Validation failed");
  });

  it("returns 401 when no session", async () => {
    mockedGetSession.mockResolvedValue(null as never);
    const request = makeRequest({
      type: "FIXED",
      value: 50000,
      destinationName: "Test",
      destinationAccount: "0123456789",
      destinationBank: "GTBank",
    });
    const response = await POST(request);
    expect(response.status).toBe(401);
  });

  it("returns 201 on valid payload and creates the rule", async () => {
    const createdRule = {
      id: "new-rule",
      type: "FIXED",
      value: 50000,
      destinationName: "Test",
      destinationAccount: "0123456789",
      destinationBank: "GTBank",
      userId: "user-1",
      active: true,
    };

    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.user.findUnique.mockResolvedValue({ id: "user-1" } as never);
    mockedPrisma.rule.create.mockResolvedValue(createdRule as never);

    const request = makeRequest({
      type: "FIXED",
      value: 50000,
      destinationName: "Test",
      destinationAccount: "0123456789",
      destinationBank: "GTBank",
      priority: 1,
    });
    const response = await POST(request);
    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body).toEqual(createdRule);
  });
});
