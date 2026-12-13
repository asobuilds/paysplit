import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const contributeSchema = z.object({
  // Money is stored in kobo (integer), never floats.
  amount: z.number().int().positive(),
});

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;

  const { id } = await params;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = contributeSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.goal.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    // Clamp the new balance so a goal can never be overfunded.
    const newAmount = Math.min(
      existing.currentAmount + parsed.data.amount,
      existing.targetAmount
    );

    const goal = await prisma.goal.update({
      where: { id: existing.id },
      data: { currentAmount: newAmount },
    });

    // Mock a Paystack transfer — real integration is out of scope.
    const transfer = {
      reference: `TFR_mock_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      amount: parsed.data.amount,
      status: "COMPLETED" as const,
      note: "Mocked transfer for a savings goal.",
    };

    return NextResponse.json({ goal, transfer });
  } catch (error) {
    console.error("Database operation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}