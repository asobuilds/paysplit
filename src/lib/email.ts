import nodemailer from "nodemailer";

export interface ReceiptSplit {
  destinationName: string;
  amount: number; // kobo
  status?: string;
}

function formatNaira(amountKobo: number): string {
  return `₦${(amountKobo / 100).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getTransport() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 465);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
}

/**
 * Sends an HTML pay-cycle receipt to the user through ZeptoMail (SMTP).
 * Fails gracefully: never throws, returns a boolean.
 */
export async function sendPayCycleReceipt(
  email: string,
  amount: number,
  splits: ReceiptSplit[]
): Promise<boolean> {
  if (!email) {
    console.warn("[Email] No recipient email provided — skipping receipt.");
    return false;
  }

  const transport = getTransport();

  if (!transport) {
    console.log("[Email Mock] Receipt not sent (SMTP not configured):", {
      email,
      amount,
      splits: splits.length,
    });
    return false;
  }

  const from = process.env.SMTP_FROM ?? "no-reply@talentnation.ai";
  const safeSplits = Array.isArray(splits) ? splits : [];
  const totalAllocated = safeSplits.reduce((sum, split) => sum + split.amount, 0);

  const rows = safeSplits
    .map(
      (split) => `
        <tr>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#111827;">${escapeHtml(
            split.destinationName
          )}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#6b7280;text-align:center;">${escapeHtml(
            split.status ?? "-"
          )}</td>
          <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#111827;text-align:right;font-variant-numeric:tabular-nums;">${formatNaira(
            split.amount
          )}</td>
        </tr>`
    )
    .join("");

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;background:#f9fafb;">
    <div style="background:#ffffff;border-radius:16px;padding:32px;border:1px solid #e5e7eb;">
      <h1 style="margin:0 0 4px;font-size:22px;color:#111827;">PaySplit receipt</h1>
      <p style="margin:0 0 24px;color:#6b7280;font-size:14px;">Your salary split has been processed.</p>

      <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:16px 20px;margin-bottom:24px;">
        <p style="margin:0;color:#065f46;font-size:13px;text-transform:uppercase;letter-spacing:.05em;">Gross amount</p>
        <p style="margin:4px 0 0;color:#047857;font-size:28px;font-weight:700;">${formatNaira(amount)}</p>
      </div>

      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <thead>
          <tr>
            <th style="padding:8px 12px;text-align:left;color:#6b7280;font-weight:600;border-bottom:1px solid #e5e7eb;">Destination</th>
            <th style="padding:8px 12px;text-align:center;color:#6b7280;font-weight:600;border-bottom:1px solid #e5e7eb;">Status</th>
            <th style="padding:8px 12px;text-align:right;color:#6b7280;font-weight:600;border-bottom:1px solid #e5e7eb;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${rows || `<tr><td colspan="3" style="padding:12px;color:#6b7280;">No splits were executed.</td></tr>`}
        </tbody>
        <tfoot>
          <tr>
            <td style="padding:12px;color:#111827;font-weight:700;">Total allocated</td>
            <td></td>
            <td style="padding:12px;color:#111827;font-weight:700;text-align:right;font-variant-numeric:tabular-nums;">${formatNaira(
              totalAllocated
            )}</td>
          </tr>
        </tfoot>
      </table>

      <p style="margin:24px 0 0;color:#9ca3af;font-size:12px;">Sent by PaySplit. Your salary, on autopilot.</p>
    </div>
  </div>`;

  try {
    await transport.sendMail({
      from,
      to: email,
      subject: `Your PaySplit receipt — ${formatNaira(amount)}`,
      html,
      text: `PaySplit receipt\nGross amount: ${formatNaira(
        amount
      )}\n\n${safeSplits
        .map((s) => `${s.destinationName}: ${formatNaira(s.amount)} (${s.status ?? "-"})`)
        .join("\n")}\n\nTotal allocated: ${formatNaira(totalAllocated)}`,
    });
    return true;
  } catch (error) {
    console.error("[Email] Failed to send pay-cycle receipt:", error);
    return false;
  }
}
