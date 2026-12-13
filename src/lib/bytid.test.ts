import { describe, it, expect, vi, beforeEach } from "vitest";

const { bvnMock } = vi.hoisted(() => ({ bvnMock: vi.fn() }));

vi.mock("@uverifyng/node", () => ({
  Bytid: class {
    identity = { bvn: bvnMock };
  },
}));

import { verifyBVN } from "@/lib/bytid";

const SANDBOX_BVN = "22212345678";

describe("verifyBVN", () => {
  beforeEach(() => {
    process.env.BYTID_API_KEY = "test_key";
    bvnMock.mockReset();
  });

  it("returns success with the record when Bytid verifies the BVN", async () => {
    const data = { id_number: SANDBOX_BVN, first_name: "ADA", last_name: "OBI" };
    bvnMock.mockResolvedValue({ status: "verified", data });

    const result = await verifyBVN(SANDBOX_BVN);

    expect(result).toEqual({ success: true, data });
    expect(bvnMock).toHaveBeenCalledWith({
      id_number: SANDBOX_BVN,
      first_name: "Test",
      last_name: "User",
    });
  });

  it("sends provided first and last names", async () => {
    bvnMock.mockResolvedValue({ status: "verified", data: null });

    await verifyBVN(SANDBOX_BVN, "Ada", "Obi");

    expect(bvnMock).toHaveBeenCalledWith({
      id_number: SANDBOX_BVN,
      first_name: "Ada",
      last_name: "Obi",
    });
  });

  it("returns success: false when Bytid does not verify the BVN", async () => {
    bvnMock.mockResolvedValue({ status: "not_found", data: null });

    const result = await verifyBVN(SANDBOX_BVN);

    expect(result).toEqual({
      success: false,
      message: "BVN verification failed",
    });
  });

  it("returns success: false when the Bytid client throws", async () => {
    bvnMock.mockRejectedValue(new Error("network down"));

    const result = await verifyBVN(SANDBOX_BVN);

    expect(result).toEqual({ success: false, message: "network down" });
  });
});
