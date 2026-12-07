import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const MOCK_USER_ID = "user_123";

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
  try {
    const rules = await prisma.rule.findMany({
      where: { userId: MOCK_USER_ID, active: true },
      orderBy: { priority: "asc" },
    });

    return NextResponse.json(rules);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch rules" },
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

  const parsed = createRuleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const rule = await prisma.rule.create({
      data: {
        ...parsed.data,
        userId: MOCK_USER_ID,
      },
    });

    return NextResponse.json(rule, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create rule" },
      { status: 500 },
    );
  }
}
