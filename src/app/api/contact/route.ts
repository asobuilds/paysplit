import { randomUUID } from "node:crypto";

import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const contactSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters")
    .max(120, "Subject must be 120 characters or fewer"),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(5000, "Message must be 5000 characters or fewer"),
});

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const referenceId = `PS-${randomUUID().slice(0, 8).toUpperCase()}`;
  const { subject, message } = parsed.data;

  // No ticket table exists yet, so the support queue is the server log. Keep
  // the message body out of logs to avoid persisting customer PII.
  console.log("[contact] support ticket created", {
    referenceId,
    userId: session.userId,
    subject,
    messageLength: message.length,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ success: true, referenceId });
}
