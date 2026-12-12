import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/lib/auth", () => ({
  getSession: vi.fn(),
}));

vi.mock("@/lib/prisma", () => ({
  prisma: {
    rule: {
      findFirst: vi.fn(),
      delete: vi.fn(),
    },
  },
}));

import { DELETE } from "./route";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const mockedGetSession = getSession as unknown as ReturnType<typeof vi.fn>;
const mockedPrisma = prisma as unknown as {
  rule: {
    findFirst: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };
};

function makeRequest(): Request {
  return new Request("http://localhost/api/beneficiaries/ben-1", {
    method: "DELETE",
  });
}

function makeContext(id: string) {
  return { params: Promise.resolve({ id }) };
}

describe("DELETE /api/beneficiaries/[id]", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns 401 Unauthorized when there is no session", async () => {
    mockedGetSession.mockResolvedValue(null);

    const response = await DELETE(makeRequest(), makeContext("ben-1"));

    expect(response.status).toBe(401);
    const body = await response.json();
    expect(body.error).toBe("Unauthorized");
    expect(mockedPrisma.rule.findFirst).not.toHaveBeenCalled();
    expect(mockedPrisma.rule.delete).not.toHaveBeenCalled();
  });

  it("returns 200 and scopes the lookup and delete to the session user", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.rule.findFirst.mockResolvedValue({ id: "ben-1" });
    mockedPrisma.rule.delete.mockResolvedValue({ id: "ben-1" });

    const response = await DELETE(makeRequest(), makeContext("ben-1"));

    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.success).toBe(true);

    expect(mockedPrisma.rule.findFirst).toHaveBeenCalledWith({
      where: { id: "ben-1", userId: "user-1" },
      select: { id: true },
    });
    expect(mockedPrisma.rule.delete).toHaveBeenCalledWith({
      where: { id: "ben-1" },
    });
  });

  it("returns 404 when the beneficiary does not belong to the session user", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.rule.findFirst.mockResolvedValue(null);

    const response = await DELETE(makeRequest(), makeContext("ben-999"));

    expect(response.status).toBe(404);
    const body = await response.json();
    expect(body.error).toBe("Beneficiary not found");
    expect(mockedPrisma.rule.delete).not.toHaveBeenCalled();
  });

  it("returns 500 when the Prisma delete throws an error", async () => {
    mockedGetSession.mockResolvedValue({ userId: "user-1" });
    mockedPrisma.rule.findFirst.mockResolvedValue({ id: "ben-1" });
    mockedPrisma.rule.delete.mockRejectedValue(
      new Error("Foreign key constraint failed")
    );

    const response = await DELETE(makeRequest(), makeContext("ben-1"));

    expect(response.status).toBe(500);
    const body = await response.json();
    expect(body.error).toBe("Internal Server Error");
  });
});
