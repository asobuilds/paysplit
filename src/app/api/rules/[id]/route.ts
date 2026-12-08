import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const ruleTypeSchema = z.enum(["PERCENTAGE", "FIXED", "HYBRID"]);

const updateRuleSchema = z
  .object({
    type: ruleTypeSchema.optional(),
    value: z.number().int().positive().optional(),
    destinationName: z.string().min(1).optional(),
    destinationAccount: z.string().min(1).optional(),
    destinationBank: z.string().min(1).optional(),
    priority: z.number().int().nonnegative().optional(),
    active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const userId = await getSession();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateRuleSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.rule.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Rule not found" }, { status: 404 });
    }

    const rule = await prisma.rule.update({
      where: { id: existing.id },
      data: parsed.data,
    });

    return NextResponse.json(rule);
  } catch {
    return NextResponse.json(
      { error: "Failed to update rule" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const userId = await getSession();

  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const existing = await prisma.rule.findFirst({
      where: { id, userId },
    });

    if (!existing) {
      return NextResponse.json({ error: "Rule not found" }, { status: 404 });
    }

    const rule = await prisma.rule.update({
      where: { id: existing.id },
      data: { active: false },
    });

    return NextResponse.json(rule);
  } catch {
    return NextResponse.json(
      { error: "Failed to delete rule" },
      { status: 500 }
    );
  }
}