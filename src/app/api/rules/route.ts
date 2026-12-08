import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

const ruleTypeSchema = z.enum(["PERCENTAGE", "FIXED", "HYBRID"]);

const createRuleSchema = z.object({
  type: ruleTypeSchema,
  value: z.number().int().positive(),
  destinationName: z.string().min(1),
  destinationAccount: z.string().min(1),
  destinationBank: z.string().min(1),
  priority: z.number().int().nonnegative().optional(),
});

export async function GET() {
  const userId = await getSession();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const rules = await prisma.rule.findMany({
      where: { userId, active: true },
      orderBy: { priority: "asc" },
    });

    return NextResponse.json(rules);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch rules" },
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

  const parsed = createRuleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 }
    );
  }

  const userId = await getSession();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Ensure the user exists so the foreign key constraint passes.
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

    const rule = await prisma.rule.create({
      data: {
        ...parsed.data,
        userId,
      },
    });

    return NextResponse.json(rule, { status: 201 });
  } catch (error) {
    console.error("Error creating rule:", error);
    return NextResponse.json(
      { error: "Failed to create rule" },
      { status: 500 }
    );
  }
}