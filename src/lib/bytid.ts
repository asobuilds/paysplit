export interface BytidBVNResponse {
  success: boolean;
  message?: string;
  data?: Record<string, unknown>;
  [key: string]: unknown;
}

/**
 * Verifies a BVN through Bytid.
 * POST {BYTID_BASE_URL}/identity/bvn
 *
 * Bytid expects the secret key as a raw token (not `Bearer <token>`) and
 * requires first_name / last_name alongside id_number.
 */
export async function verifyBVN(
  bvn: string,
  firstName?: string,
  lastName?: string
): Promise<BytidBVNResponse> {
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
        Authorization: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id_number: bvn,
        first_name: firstName || "Test",
        last_name: lastName || "User",
      }),
    });

    if (!response.ok) {
      // Log the exact response body so the failing request format is visible.
      const errorText = await response.text().catch(() => "");
      console.error("Bytid API Error:", response.status, errorText);

      let parsedMessage: string | undefined;
      try {
        const parsed = JSON.parse(errorText) as { message?: unknown; detail?: unknown };
        if (typeof parsed.message === "string") parsedMessage = parsed.message;
        else if (typeof parsed.detail === "string") parsedMessage = parsed.detail;
      } catch {
        // Non-JSON body; fall through to the raw text.
      }

      return {
        success: false,
        message:
          parsedMessage ||
          errorText ||
          `Bytid API error: ${response.status} ${response.statusText}`,
        status: response.status,
      };
    }

    const body = (await response.json().catch(() => null)) as
      | BytidBVNResponse
      | null;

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
