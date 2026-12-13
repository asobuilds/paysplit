import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { z } from "zod";

export const dynamic = "force-dynamic";

const ruleTypeSchema = z.enum(["PERCENTAGE", "FIXED", "HYBRID"]);

const createRuleSchema = z.object({
  type: ruleTypeSchema,
  value: z.number().int().positive(),
  destinationName: z.string().min(1),
  destinationAccount: z.string().regex(/^\d{10}$/, "Account number must be exactly 10 digits"),
  destinationBank: z.string().min(1),
  priority: z.number().int().nonnegative().optional(),
});

export async function GET() {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;
  // Ensure userId is available for DB queries

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  try {
    const rules = await prisma.rule.findMany({
      where: { userId, active: true },
      orderBy: { priority: "asc" },
    });

    return NextResponse.json(rules);
  } catch (error) {
    console.error(
      "Failed to fetch rules:",
      error instanceof Error ? error.message : "Unknown error"
    );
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

  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = session;
  // Ensure userId is available for DB queries

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const rule = await prisma.rule.create({
      data: {
        ...parsed.data,
        userId: user.id,
      },
    });

    return NextResponse.json(rule, { status: 201 });
  } catch (error) {
    console.error("Database operation failed:", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json(
      { error: "An unexpected error occurred. Please try again." },
      { status: 500 }
    );
  }
}