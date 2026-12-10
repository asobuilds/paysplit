import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the auth module
vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(),
}));

// Mock the prisma module
vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: { findUnique: vi.fn() },
    goal: {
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
  goal: {
    findMany: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
};

function makeRequest(body: unknown): Request {
  return new Request("http://localhost/api/goals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const validBody = {
  name: "Emergency Fund",
  targetAmount: 5_000_000, // 50,000.00 in kobo
  targetDate: "2027-01-01",
};

describe("POST /api/goals (Create Goal)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when there is no session (and the body is valid)", async () => {
    mockedGetSession.mockResolvedValue(null);
    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(401);

    const body = await response.json();
    expect(body.error).toBe("Unauthorized");
    expect(mockedPrisma.goal.create).not.toHaveBeenCalled();
  });

  it("returns 400 when targetAmount is missing (Zod validation)", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    const response = await POST(
      makeRequest({ name: "Emergency Fund", targetDate: "2027-01-01" })
    );
    expect(response.status).toBe(400);

    const body = await response.json();
    expect(body.error).toBe("Validation failed");
    expect(body.details).toBeDefined();
  });

  it("returns 400 when targetAmount is a non-positive float (money must be positive integer kobo)", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    const response = await POST(
      makeRequest({ ...validBody, targetAmount: 3.14 })
    );
    expect(response.status).toBe(400);

    const body = await response.json();
    expect(body.error).toBe("Validation failed");
  });

  it("returns 400 when targetAmount is negative", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    const response = await POST(makeRequest({ ...validBody, targetAmount: -100 }));
    expect(response.status).toBe(400);
    const body = await response.json();
    expect(body.error).toBe("Validation failed");
  });

  it("returns 201 and calls prisma.goal.create on valid input", async () => {
    const createdGoal = {
      id: "goal-1",
      name: validBody.name,
      targetAmount: validBody.targetAmount,
      userId: "user-1",
    };

    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.user.findUnique.mockResolvedValue({ id: "user-1" } as never);
    mockedPrisma.goal.create.mockResolvedValue(createdGoal as never);

    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(201);

    const body = await response.json();
    expect(body).toEqual(createdGoal);

    expect(mockedPrisma.goal.create).toHaveBeenCalledWith({
      data: {
        name: validBody.name,
        targetAmount: validBody.targetAmount,
        targetDate: expect.any(Date),
        userId: "user-1",
      },
    });
  });

  it("returns 404 when the user does not exist in the database", async () => {
    mockedGetSession.mockResolvedValue({ userId: "ghost" });
    mockedPrisma.user.findUnique.mockResolvedValue(null);

    const response = await POST(makeRequest(validBody));
    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body.error).toBe("User not found");
    expect(mockedPrisma.goal.create).not.toHaveBeenCalled();
  });
});

describe("GET /api/goals (Fetch Goals)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 when there is no session", async () => {
    mockedGetSession.mockResolvedValue(null);
    const response = await GET();
    expect(response.status).toBe(401);

    const body = await response.json();
    expect(body.error).toBe("Unauthorized");
    expect(mockedPrisma.goal.findMany).not.toHaveBeenCalled();
  });

  it("returns the goals array scoped strictly to the session userId", async () => {
    const mockGoals = [
      { id: "g1", userId: "user-1", name: "Emergency Fund", targetAmount: 5_000_000 },
      { id: "g2", userId: "user-1", name: "House", targetAmount: 50_000_000 },
    ];

    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.user.findUnique.mockResolvedValue({ id: "user-1" } as never);
    mockedPrisma.goal.findMany.mockResolvedValue(mockGoals as never);

    const response = await GET();
    expect(response.status).toBe(200);

    const body = await response.json();
    expect(body).toEqual(mockGoals);

    // The query must be scoped to the signed-in user only.
    expect(mockedPrisma.goal.findMany).toHaveBeenCalledWith({
      where: { userId: "user-1" },
      orderBy: { createdAt: "desc" },
    });
  });

  it("returns 404 when the user does not exist in the database", async () => {
    mockedGetSession.mockResolvedValue({ userId: "ghost" });
    mockedPrisma.user.findUnique.mockResolvedValue(null);

    const response = await GET();
    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body.error).toBe("User not found");
  });
});
