import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

import { verifyBVN } from "@/lib/bytid";

const SANDBOX_BVN = "22212345678";

const originalApiKey = process.env.BYTID_API_KEY;
const originalBaseUrl = process.env.BYTID_BASE_URL;

function mockFetch(response: {
  ok: boolean;
  status?: number;
  statusText?: string;
  json?: unknown;
}) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: response.ok,
    status: response.status ?? (response.ok ? 200 : 400),
    statusText: response.statusText ?? "",
    json: async () => response.json,
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("verifyBVN", () => {
  beforeEach(() => {
    process.env.BYTID_API_KEY = "test_key";
    process.env.BYTID_BASE_URL = "https://api.bytid.com";
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    process.env.BYTID_API_KEY = originalApiKey;
    process.env.BYTID_BASE_URL = originalBaseUrl;
  });

  it("returns the success object from Bytid", async () => {
    const expected = {
      success: true,
      data: { id_number: SANDBOX_BVN, first_name: "ADA", last_name: "OBI" },
    };
    const fetchMock = mockFetch({ ok: true, json: expected });

    const result = await verifyBVN(SANDBOX_BVN);

    expect(result).toEqual(expected);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.bytid.com/identity/bvn");
    expect(init?.method).toBe("POST");
    expect(init?.headers).toMatchObject({
      Authorization: "test_key",
      "Content-Type": "application/json",
    });
    expect(JSON.parse(init?.body)).toEqual({
      id_number: SANDBOX_BVN,
      first_name: "Test",
      last_name: "User",
    });
  });

  it("sends provided first and last names", async () => {
    const fetchMock = mockFetch({ ok: true, json: { success: true } });

    await verifyBVN(SANDBOX_BVN, "Ada", "Obi");

    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(init?.body)).toEqual({
      id_number: SANDBOX_BVN,
      first_name: "Ada",
      last_name: "Obi",
    });
  });

  it("returns success: false with a message on an API error", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        statusText: "Bad Request",
        text: async () => JSON.stringify({ message: "Invalid BVN" }),
      })
    );

    const result = await verifyBVN(SANDBOX_BVN);

    expect(result.success).toBe(false);
    expect(result.message).toBe("Invalid BVN");
    expect(result.status).toBe(400);
  });

  it("returns success: false when the API key is missing", async () => {
    delete process.env.BYTID_API_KEY;
    const fetchMock = mockFetch({ ok: true, json: {} });

    const result = await verifyBVN(SANDBOX_BVN);

    expect(result.success).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("returns success: false when fetch throws", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockRejectedValue(new Error("network down"))
    );

    const result = await verifyBVN(SANDBOX_BVN);

    expect(result.success).toBe(false);
    expect(result.message).toBe("network down");
  });
});
