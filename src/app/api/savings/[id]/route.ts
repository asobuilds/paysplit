import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const updateGoalSchema = z
  .object({
    name: z.string().min(1).optional(),
    // Money is stored in kobo (integer), never floats.
    targetAmount: z.number().int().positive().optional(),
    targetDate: z.string().min(1).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;

  const { id } = await params;

  try {
    const goal = await prisma.goal.findFirst({
      where: { id, userId },
    });

    if (!goal) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    return NextResponse.json(goal);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch goal" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, { params }: RouteContext) {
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

  const parsed = updateGoalSchema.safeParse(body);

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

    if (
      parsed.data.targetAmount !== undefined &&
      parsed.data.targetAmount < existing.currentAmount
    ) {
      return NextResponse.json(
        { error: "Target cannot be lower than the amount already saved" },
        { status: 400 }
      );
    }

    const goal = await prisma.goal.update({
      where: { id: existing.id },
      data: {
        ...parsed.data,
        targetDate: parsed.data.targetDate
          ? new Date(parsed.data.targetDate)
          : undefined,
      },
    });

    return NextResponse.json(goal);
  } catch {
    return NextResponse.json(
      { error: "Failed to update goal" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;

  const { id } = await params;

  try {
    const existing = await prisma.goal.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Goal not found" }, { status: 404 });
    }

    await prisma.goal.delete({ where: { id: existing.id, userId } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(
      "Failed to delete goal:",
      error instanceof Error ? error.message : "Unknown error"
    );

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return NextResponse.json(
        {
          error:
            "Cannot delete goal because it is linked to other records.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}
