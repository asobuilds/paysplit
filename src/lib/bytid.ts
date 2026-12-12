export interface BytidBVNResponse {
  success: boolean;
  message?: string;
  data?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * Verifies a BVN through Bytid.
 * POST {BYTID_BASE_URL}/identity/bvn
 */
export async function verifyBVN(bvn: string): Promise<BytidBVNResponse> {
  const apiKey = process.env.BYTID_API_KEY;
  const baseUrl = process.env.BYTID_BASE_URL ?? "https://api.bytid.com";

  if (!apiKey) {
    console.warn("[Bytid] BYTID_API_KEY is not configured.");
    return {
      success: false,
      message: "BVN verification is not configured.",
    };
  }

  try {
    const response = await fetch(`${baseUrl}/identity/bvn`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id_number: bvn }),
    });

    const body = (await response.json().catch(() => null)) as
      | BytidBVNResponse
      | null;

    if (!response.ok) {
      console.error("[Bytid] BVN verification failed:", {
        status: response.status,
        message: body?.message,
      });
      return {
        success: false,
        message:
          body?.message ?? `Bytid API error: ${response.status} ${response.statusText}`,
      };
    }

    if (!body) {
      return { success: false, message: "Empty response from Bytid." };
    }

    return body;
  } catch (error) {
    console.error("[Bytid] Exception verifying BVN:", error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unknown error verifying BVN",
    };
  }
}
