import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma, withRetry } from "@/lib/prisma";

const MOCK_USER_ID = "user_123";

const createGoalSchema = z.object({
  name: z.string().min(1),
  // Money is stored in kobo (integer), never floats.
  targetAmount: z.number().int().positive(),
  targetDate: z.string().min(1),
});

export async function GET() {
  try {
    const goals = await prisma.goal.findMany({
      where: { userId: MOCK_USER_ID },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(goals);
  } catch (error) {
    console.error("Error fetching goals:", error);
    return NextResponse.json(
      { error: "Failed to fetch goals" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createGoalSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    await prisma.user.upsert({
      where: { id: MOCK_USER_ID },
      update: { email: "demo@paysplit.ng" },
      create: {
        id: MOCK_USER_ID,
        email: "demo@paysplit.ng",
        name: "Demo User",
      },
    });

    const goal = await withRetry(
      () =>
        prisma.goal.create({
          data: {
            name: parsed.data.name,
            targetAmount: parsed.data.targetAmount,
            targetDate: new Date(parsed.data.targetDate),
            userId: MOCK_USER_ID,
          },
        }),
      2
    );

    return NextResponse.json(goal, { status: 201 });
  } catch (error) {
    console.error("Error creating goal:", error);
    return NextResponse.json(
      { error: "Failed to create goal" },
      { status: 500 },
    );
  }
}
