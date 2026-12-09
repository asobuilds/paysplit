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
        reference: `MOCK_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      },
    };
  }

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
      return {
        status: false,
        message: body.message || `Paystack API error: ${response.status}`,
        data: body.data,
      };
    }

    return body;
  } catch (error) {
    return {
      status: false,
      message: error instanceof Error ? error.message : "Unknown error initiating transfer",
    };
  }
}
