// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest";

// In-memory cookie store that backs the mocked `next/headers` cookies API.
let cookieStore: Record<string, string> = {};

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name in cookieStore ? { name, value: cookieStore[name] } : undefined,
    set: (name: string, value: string) => {
      cookieStore[name] = value;
    },
  }),
}));

import {
  hashPassword,
  verifyPassword,
  createSession,
  getSession,
  deleteSession,
} from "@/lib/auth";

describe("hashPassword", () => {
  it("returns a bcrypt hash, not the plain password", async () => {
    const hashed = await hashPassword("s3cret-password");

    expect(hashed).not.toBe("s3cret-password");
    // bcrypt hashes start with a $2 prefix and are 60 chars long.
    expect(hashed).toMatch(/^\$2[aby]\$/);
    expect(hashed).toHaveLength(60);
    // The same password should produce different salts each time.
    const other = await hashPassword("s3cret-password");
    expect(other).not.toBe(hashed);
  });
});

describe("verifyPassword", () => {
  it("returns true for a matching password", async () => {
    const hashed = await hashPassword("correct-horse");
    await expect(verifyPassword("correct-horse", hashed)).resolves.toBe(true);
  });

  it("returns false for a wrong password", async () => {
    const hashed = await hashPassword("correct-horse");
    await expect(verifyPassword("wrong-password", hashed)).resolves.toBe(false);
  });
});

describe("createSession / getSession", () => {
  beforeEach(() => {
    cookieStore = {};
  });

  it("stores a JWT containing the userId and reads it back via getSession", async () => {
    await createSession("user-123");

    // The cookie must actually have been written.
    expect(cookieStore["paysplit_session"]).toBeTruthy();

    const session = await getSession();
    expect(session?.userId).toBe("user-123");
  });

  it("returns null when no session cookie exists", async () => {
    await expect(getSession()).resolves.toBeNull();
  });

  it("returns null when the cookie is tampered with (invalid signature)", async () => {
    await createSession("user-999");
    cookieStore["paysplit_session"] = "garbage.not.a.valid.jwt";

    await expect(getSession()).resolves.toBeNull();
  });

  it("deleteSession clears the active session", async () => {
    await createSession("user-555");
    await expect(getSession()).resolves.toMatchObject({ userId: "user-555" });

    await deleteSession();
    await expect(getSession()).resolves.toBeNull();
  });
});
