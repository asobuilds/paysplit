import { NextResponse } from "next/server";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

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

  const { subject, message } = parsed.data;

  try {
    const ticket = await prisma.supportTicket.create({
      data: {
        subject,
        message,
        userId: session.userId,
      },
      select: {
        id: true,
        status: true,
        createdAt: true,
      },
    });

    console.log("[contact] support ticket saved", {
      ticketId: ticket.id,
      userId: session.userId,
      subject,
      status: ticket.status,
    });

    return NextResponse.json({
      success: true,
      ticketId: ticket.id,
      status: ticket.status,
      createdAt: ticket.createdAt,
    });
  } catch (error) {
    console.error(
      "Support ticket creation failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
