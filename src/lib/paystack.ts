const PAYSTACK_BASE_URL = "https://api.paystack.co";

export interface PaystackTransferResponse {
  status: boolean;
  message: string;
  data?: {
    id?: number;
    recipient_code?: string;
    amount?: number;
    status?: string;
    reference?: string;
  };
}

export async function initiateTransfer(
  amountKobo: number,
  recipientCode: string,
  reason: string
): Promise<PaystackTransferResponse> {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;

  // If no secret key is configured, fall back to simulated success so local
  // development does not break.  The mock returns a reference prefixed with
  // "TEST_" so callers can distinguish it from a real Paystack reference.
  if (!secretKey) {
    console.log("[Paystack Mock] Transfer simulated (no secret key configured):", {
      amountKobo,
      recipientCode,
      reason,
    });
    return {
      status: true,
      message: "Mock transfer successful",
      data: {
        recipient_code: recipientCode,
        amount: amountKobo,
        status: "success",
        reference: `TEST_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      },
    };
  }

  // Test-mode secret key (sk_test_) — use real Paystack API.
  // Live-mode secret key (sk_live_) also proceeds; we only gate on existence
  // so that the fallback mock does not activate when a key is intentionally set.
  try {
    const response = await fetch(`${PAYSTACK_BASE_URL}/transfer`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountKobo,
        recipient: recipientCode,
        reason,
      }),
    });

    const body = (await response.json()) as PaystackTransferResponse;

    if (!response.ok) {
      // Log the real Paystack error to the database so the UI can display it.
      // The payload is minimal — we only store message + status code.
      // (The caller / pay-cycle route is responsible for persisting this via Prisma.)
      const errorPayload = {
        message: body.message || `Paystack API error: ${response.status}`,
        statusCode: response.status,
        rawBody: JSON.stringify(body),
      };
      console.error("[Paystack] API error — would log to DB:", errorPayload);
      return {
        status: false,
        message: body.message || `Paystack API error: ${response.status}`,
        data: body.data,
      };
    }

    return body;
  } catch (error) {
    console.error("[Paystack] Exception initiating transfer:", error);
    return {
      status: false,
      message:
        error instanceof Error ? error.message : "Unknown error initiating transfer",
    };
  }
}
