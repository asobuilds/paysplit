import { NextResponse } from "next/server";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getSession();

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  if (!id) {
    return NextResponse.json({ error: "Missing beneficiary id" }, { status: 400 });
  }

  try {
    // Beneficiaries are persisted as Rule destinations in the current schema,
    // so we resolve the owning rule scoped to the session user before deleting.
    const beneficiary = await prisma.rule.findFirst({
      where: { id, userId: session.userId },
      select: { id: true },
    });

    if (!beneficiary) {
      return NextResponse.json(
        { error: "Beneficiary not found" },
        { status: 404 }
      );
    }

    await prisma.rule.delete({ where: { id: beneficiary.id } });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error(
      "Failed to delete beneficiary:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
