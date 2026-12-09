import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

const createGoalSchema = z.object({
  name: z.string().min(1),
  // Money is stored in kobo (integer), never floats.
  targetAmount: z.number().int().positive(),
  targetDate: z.string().min(1),
});

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;

  try {
    const goals = await prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(goals);
  } catch (error) {
    console.error("Error fetching goals:", error);
    return NextResponse.json(
      { error: "Failed to fetch goals" },
      { status: 500 }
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
      { status: 400 }
    );
  }

  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;

  try {
    await prisma.user.upsert({
      where: { id: userId },
      update: {
        email: "user@paysplit.ng",
        password: "password123",
      },
      create: {
        id: userId,
        email: "user@paysplit.ng",
        name: "User",
        password: "password123",
      },
    });

    const goal = await prisma.goal.create({
      data: {
        name: parsed.data.name,
        targetAmount: parsed.data.targetAmount,
        targetDate: new Date(parsed.data.targetDate),
        userId,
      },
    });

    return NextResponse.json(goal, { status: 201 });
  } catch (error) {
    console.error("DATABASE ERROR:", error);
    console.error("Error creating goal:", error);
    return NextResponse.json(
      { error: "Failed to create goal" },
      { status: 500 }
    );
  }
}